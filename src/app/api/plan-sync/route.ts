import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { LOCAL_PLAN_SCHEMA_VERSION, type LocalPlanAction, type LocalPlanDocument, type LocalPlanGoal, type LocalPlanMilestone } from "@/domain/planning";

function isAction(value: unknown): value is LocalPlanAction {
  if (!value || typeof value !== "object") return false;
  const action = value as Record<string, unknown>;
  return typeof action.id === "string" && action.id.length <= 100 &&
    typeof action.title === "string" && action.title.length <= 500 &&
    typeof action.done === "boolean" &&
    (action.targetDate === undefined || (typeof action.targetDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(action.targetDate))) &&
    (action.updatedAt === undefined || (typeof action.updatedAt === "string" && !Number.isNaN(Date.parse(action.updatedAt))));
}

function isMilestone(value: unknown): value is LocalPlanMilestone {
  if (!value || typeof value !== "object") return false;
  const milestone = value as Record<string, unknown>;
  return typeof milestone.id === "string" && milestone.id.length <= 100 &&
    typeof milestone.title === "string" && milestone.title.length <= 500 &&
    (milestone.period === "month" || milestone.period === "week") &&
    typeof milestone.periodValue === "string" && milestone.periodValue.length <= 20 &&
    Array.isArray(milestone.actions) && milestone.actions.length <= 500 && milestone.actions.every(isAction);
}

function isGoal(value: unknown): value is LocalPlanGoal {
  if (!value || typeof value !== "object") return false;
  const goal = value as Record<string, unknown>;
  return typeof goal.id === "string" && goal.id.length <= 100 &&
    typeof goal.title === "string" && goal.title.length <= 500 &&
    typeof goal.outcome === "string" && goal.outcome.length <= 2000 &&
    typeof goal.horizon === "string" && goal.horizon.length <= 100 &&
    typeof goal.targetDate === "string" && (goal.targetDate === "" || /^\d{4}-\d{2}-\d{2}$/.test(goal.targetDate)) &&
    Array.isArray(goal.actions) && goal.actions.length <= 500 && goal.actions.every(isAction) &&
    (goal.milestones === undefined || (Array.isArray(goal.milestones) && goal.milestones.length <= 500 && goal.milestones.every(isMilestone)));
}

function isDocument(value: unknown): value is LocalPlanDocument & { deletedGoalIds: string[] } {
  if (!value || typeof value !== "object") return false;
  const document = value as Record<string, unknown>;
  return document.schemaVersion === LOCAL_PLAN_SCHEMA_VERSION &&
    Array.isArray(document.goals) && document.goals.length <= 1000 && document.goals.every(isGoal) &&
    Array.isArray(document.deletedGoalIds) && document.deletedGoalIds.length <= 5000 &&
    document.deletedGoalIds.every((id) => typeof id === "string" && id.length <= 100);
}

async function getUserId() {
  const { data: session } = await auth.getSession();
  return session?.user?.id ?? null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "Sign in to sync your plan." }, { status: 401 });

  try {
    const rows = await sql`SELECT document, version FROM app_user_plans WHERE user_id = ${userId} LIMIT 1`;
    const row = rows[0] as { document: unknown; version: number } | undefined;
    return Response.json({ accountId: userId, document: row?.document ?? null, version: row?.version ?? 0 }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return Response.json({ error: "Plan sync is temporarily unavailable." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "Sign in to sync your plan." }, { status: 401 });

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 1_000_000) return Response.json({ error: "This plan is too large to sync." }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid sync request." }, { status: 400 });
  }

  if (!body || typeof body !== "object") return Response.json({ error: "Invalid sync request." }, { status: 400 });
  const payload = body as Record<string, unknown>;
  if (!isDocument(payload.document) || !Number.isSafeInteger(payload.expectedVersion) || (payload.expectedVersion as number) < 0) {
    return Response.json({ error: "Invalid plan data." }, { status: 400 });
  }

  try {
    const rows = await sql`
      INSERT INTO app_user_plans (user_id, document, version, updated_at)
      VALUES (${userId}, ${JSON.stringify(payload.document)}::jsonb, 1, now())
      ON CONFLICT (user_id) DO UPDATE
      SET document = EXCLUDED.document, version = app_user_plans.version + 1, updated_at = now()
      WHERE app_user_plans.version = ${payload.expectedVersion as number}
      RETURNING version
    `;
    if (rows[0]) return Response.json({ version: Number(rows[0].version) });

    const current = await sql`SELECT document, version FROM app_user_plans WHERE user_id = ${userId} LIMIT 1`;
    const row = current[0] as { document: unknown; version: number } | undefined;
    return Response.json({ conflict: true, document: row?.document ?? null, version: row?.version ?? 0 }, { status: 409 });
  } catch {
    return Response.json({ error: "Plan sync is temporarily unavailable." }, { status: 503 });
  }
}
