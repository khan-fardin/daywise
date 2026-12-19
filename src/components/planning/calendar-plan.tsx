"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { LOCAL_PLAN_SCHEMA_VERSION, type LocalPlanAction, type LocalPlanGoal, type LocalPlanMilestone } from "@/domain/planning";
import type { Locale } from "@/components/calendar/calendar-app";

const planKey = "daywise-local-plan-v1";
const metaKey = "daywise-plan-sync-meta-v1";
const planEvent = "daywise-plan-change";
const emptyGoals: LocalPlanGoal[] = [];
let cachedRaw: string | null | undefined;
let cachedGoals: LocalPlanGoal[] = emptyGoals;

function isAction(value: unknown): value is LocalPlanAction {
  if (!value || typeof value !== "object") return false;
  const action = value as Record<string, unknown>;
  return typeof action.id === "string" && typeof action.title === "string" && typeof action.done === "boolean" &&
    (action.targetDate === undefined || typeof action.targetDate === "string") &&
    (action.updatedAt === undefined || typeof action.updatedAt === "string");
}

function isMilestone(value: unknown): value is LocalPlanMilestone {
  if (!value || typeof value !== "object") return false;
  const milestone = value as Record<string, unknown>;
  return typeof milestone.id === "string" && typeof milestone.title === "string" &&
    (milestone.period === "month" || milestone.period === "week") && typeof milestone.periodValue === "string" &&
    Array.isArray(milestone.actions) && milestone.actions.every(isAction);
}

function isGoal(value: unknown): value is LocalPlanGoal {
  if (!value || typeof value !== "object") return false;
  const goal = value as Record<string, unknown>;
  return typeof goal.id === "string" && typeof goal.title === "string" && typeof goal.outcome === "string" &&
    typeof goal.horizon === "string" && typeof goal.targetDate === "string" &&
    Array.isArray(goal.actions) && goal.actions.every(isAction) &&
    (goal.milestones === undefined || (Array.isArray(goal.milestones) && goal.milestones.every(isMilestone)));
}

function parseGoals(raw: string | null) {
  try {
    const value = JSON.parse(raw ?? "null") as { schemaVersion?: unknown; goals?: unknown } | null;
    return value?.schemaVersion === LOCAL_PLAN_SCHEMA_VERSION && Array.isArray(value.goals)
      ? value.goals.filter(isGoal)
      : emptyGoals;
  } catch {
    return emptyGoals;
  }
}

function getSnapshot() {
  try {
    const raw = window.localStorage.getItem(planKey);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedGoals = parseGoals(raw);
    }
  } catch {
    cachedRaw = null;
    cachedGoals = emptyGoals;
  }
  return cachedGoals;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(planEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(planEvent, callback);
  };
}

function replaceGoals(goals: LocalPlanGoal[]) {
  const raw = JSON.stringify({ schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals });
  try {
    window.localStorage.setItem(planKey, raw);
    cachedRaw = raw;
    cachedGoals = goals;
    window.dispatchEvent(new Event(planEvent));
    return true;
  } catch {
    return false;
  }
}

function mergeActions(local: LocalPlanAction[], remote: LocalPlanAction[]) {
  const byId = new Map(remote.map((item) => [item.id, item]));
  for (const item of local) {
    const prior = byId.get(item.id);
    if (!prior) byId.set(item.id, item);
    else {
      const localTime = item.updatedAt ? Date.parse(item.updatedAt) : 0;
      const remoteTime = prior.updatedAt ? Date.parse(prior.updatedAt) : 0;
      const latest = localTime >= remoteTime ? item : prior;
      byId.set(item.id, { ...prior, ...latest });
    }
  }
  return [...byId.values()];
}

function mergeGoals(local: LocalPlanGoal[], remote: LocalPlanGoal[], deleted: string[]) {
  const removed = new Set(deleted);
  const byId = new Map(remote.filter((goal) => !removed.has(goal.id)).map((goal) => [goal.id, goal]));
  for (const goal of local) {
    if (removed.has(goal.id)) continue;
    const prior = byId.get(goal.id);
    if (!prior) {
      byId.set(goal.id, goal);
      continue;
    }
    const milestones = new Map((prior.milestones ?? []).map((milestone) => [milestone.id, milestone]));
    for (const milestone of goal.milestones ?? []) {
      const old = milestones.get(milestone.id);
      milestones.set(milestone.id, old
        ? { ...old, ...milestone, actions: mergeActions(milestone.actions, old.actions) }
        : milestone);
    }
    byId.set(goal.id, { ...prior, ...goal, actions: mergeActions(goal.actions, prior.actions), milestones: [...milestones.values()] });
  }
  return [...byId.values()];
}

function syncMetadata() {
  try {
    const value = JSON.parse(window.localStorage.getItem(metaKey) ?? "null") as { accountId?: unknown; deletedGoalIds?: unknown } | null;
    return {
      accountId: typeof value?.accountId === "string" ? value.accountId : undefined,
      deletedGoalIds: Array.isArray(value?.deletedGoalIds) ? value.deletedGoalIds.filter((id): id is string => typeof id === "string") : [],
    };
  } catch {
    return { deletedGoalIds: [] as string[] };
  }
}

type SyncStatus = "local" | "synced" | "offline" | "error";

async function synchronizePlan(): Promise<SyncStatus> {
  if (!navigator.onLine) return "offline";
  try {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const response = await fetch("/api/plan-sync", { cache: "no-store" });
      if (response.status === 401) return "local";
      if (!response.ok) return "error";
      const remote = await response.json() as { accountId: string; document: { goals?: unknown; deletedGoalIds?: unknown } | null; version: number };
      let meta = syncMetadata();
      let local = getSnapshot();

      if (meta.accountId && meta.accountId !== remote.accountId) {
        try {
          window.localStorage.setItem(`${planKey}:account:${meta.accountId}`, JSON.stringify({ goals: local, deletedGoalIds: meta.deletedGoalIds }));
          const accountCopy = JSON.parse(window.localStorage.getItem(`${planKey}:account:${remote.accountId}`) ?? "null") as { goals?: unknown; deletedGoalIds?: unknown } | null;
          local = Array.isArray(accountCopy?.goals) ? accountCopy.goals.filter(isGoal) : [];
          meta = { accountId: remote.accountId, deletedGoalIds: Array.isArray(accountCopy?.deletedGoalIds) ? accountCopy.deletedGoalIds.filter((id): id is string => typeof id === "string") : [] };
          replaceGoals(local);
        } catch {
          local = [];
          meta = { accountId: remote.accountId, deletedGoalIds: [] };
          replaceGoals([]);
        }
      }

      const remoteGoals = Array.isArray(remote.document?.goals) ? remote.document.goals.filter(isGoal) : [];
      const remoteDeleted = Array.isArray(remote.document?.deletedGoalIds)
        ? remote.document.deletedGoalIds.filter((id): id is string => typeof id === "string")
        : [];
      const deletedGoalIds = [...new Set([...remoteDeleted, ...meta.deletedGoalIds])];
      const goals = mergeGoals(local, remoteGoals, deletedGoalIds);
      const document = { schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals, deletedGoalIds };
      if (JSON.stringify(local) !== JSON.stringify(goals)) replaceGoals(goals);
      try { window.localStorage.setItem(metaKey, JSON.stringify({ accountId: remote.accountId, deletedGoalIds })); } catch { /* Local plan still works. */ }

      if (remote.document === null && goals.length === 0 && deletedGoalIds.length === 0) return "synced";
      if (remote.document && JSON.stringify({ schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals: remoteGoals, deletedGoalIds: remoteDeleted }) === JSON.stringify(document)) return "synced";

      const save = await fetch("/api/plan-sync", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document, expectedVersion: remote.version }),
      });
      if (save.status === 409) continue;
      return save.ok ? "synced" : "error";
    }
    return "error";
  } catch {
    return navigator.onLine ? "error" : "offline";
  }
}

export type CalendarPlanItem = {
  id: string;
  title: string;
  goalTitle: string;
  done: boolean;
  kind: "action" | "goal";
  date?: string;
};

export function planItemsForDate(goals: LocalPlanGoal[], date: string): CalendarPlanItem[] {
  const items: CalendarPlanItem[] = [];
  for (const goal of goals) {
    if (goal.targetDate === date) items.push({ id: `goal:${goal.id}`, title: goal.title, goalTitle: "Goal deadline", done: false, kind: "goal", date });
    for (const action of goal.actions) {
      if (action.targetDate === date) items.push({ ...action, goalTitle: goal.title, kind: "action", date });
    }
    for (const milestone of goal.milestones ?? []) {
      for (const action of milestone.actions) {
        if (action.targetDate === date) items.push({ ...action, goalTitle: `${goal.title} · ${milestone.title}`, kind: "action", date });
      }
    }
  }
  return items;
}

export function planItemsForMonth(goals: LocalPlanGoal[], year: number, month: number): CalendarPlanItem[] {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthStart = `${prefix}-01`;
  const monthEnd = `${prefix}-${String(new Date(Date.UTC(year, month + 1, 0)).getUTCDate()).padStart(2, "0")}`;
  const items: CalendarPlanItem[] = [];
  for (const goal of goals) {
    if (goal.targetDate.startsWith(prefix)) items.push({ id: `goal:${goal.id}`, title: goal.title, goalTitle: goal.targetDate, done: false, kind: "goal", date: goal.targetDate });
    for (const action of [...goal.actions, ...(goal.milestones ?? []).flatMap((milestone) => milestone.actions)]) {
      if (action.targetDate?.startsWith(prefix)) items.push({ ...action, goalTitle: goal.title, kind: "action", date: action.targetDate });
    }
    for (const milestone of goal.milestones ?? []) {
      if (milestone.period === "month" && milestone.periodValue === prefix) {
        items.push({ id: `milestone:${milestone.id}`, title: milestone.title, goalTitle: goal.title, done: false, kind: "goal" });
      } else if (milestone.period === "week") {
        const match = /^(\d{4})-W(\d{2})$/.exec(milestone.periodValue);
        if (match) {
          const weekYear = Number(match[1]);
          const weekNumber = Number(match[2]);
          const weekStart = new Date(Date.UTC(weekYear, 0, 4));
          weekStart.setUTCDate(weekStart.getUTCDate() - ((weekStart.getUTCDay() + 6) % 7) + (weekNumber - 1) * 7);
          const startKey = weekStart.toISOString().slice(0, 10);
          const weekEnd = new Date(weekStart);
          weekEnd.setUTCDate(weekEnd.getUTCDate() + 6);
          const endKey = weekEnd.toISOString().slice(0, 10);
          if (startKey <= monthEnd && endKey >= monthStart) {
            items.push({ id: `milestone:${milestone.id}`, title: milestone.title, goalTitle: `${goal.title} · ${milestone.periodValue}`, done: false, kind: "goal" });
          }
        }
      }
    }
  }
  return items;
}

export function useCalendarPlan() {
  const goals = useSyncExternalStore(subscribe, getSnapshot, () => emptyGoals);
  const [status, setStatus] = useState<SyncStatus>("local");

  useEffect(() => {
    let mounted = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inFlight = false;
    let queued = false;
    const sync = async () => {
      if (inFlight) {
        queued = true;
        return;
      }
      inFlight = true;
      const next = await synchronizePlan();
      if (mounted) setStatus(next);
      inFlight = false;
      if (queued && mounted) {
        queued = false;
        timer = setTimeout(() => void sync(), 100);
      }
    };
    const onChange = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void sync(), 450);
    };
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === planKey || event.key === metaKey) onChange();
    };
    const onVisible = () => { if (document.visibilityState === "visible") void sync(); };
    void sync();
    window.addEventListener(planEvent, onChange);
    window.addEventListener("storage", onStorage);
    window.addEventListener("online", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      mounted = false;
      if (timer) clearTimeout(timer);
      window.removeEventListener(planEvent, onChange);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  function addAction(goalId: string, title: string, targetDate: string) {
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const current = getSnapshot();
    return replaceGoals(current.map((goal) => goal.id === goalId
      ? { ...goal, actions: [...goal.actions, { id, title, done: false, targetDate }] }
      : goal));
  }

  function toggleAction(id: string, date: string) {
    const current = getSnapshot();
    return replaceGoals(current.map((goal) => ({
      ...goal,
      actions: goal.actions.map((action) => action.id === id && action.targetDate === date ? { ...action, done: !action.done, updatedAt: new Date().toISOString() } : action),
      milestones: (goal.milestones ?? []).map((milestone) => ({
        ...milestone,
        actions: milestone.actions.map((action) => action.id === id && action.targetDate === date ? { ...action, done: !action.done, updatedAt: new Date().toISOString() } : action),
      })),
    })));
  }

  return { goals, status, addAction, toggleAction };
}

export function CalendarDayPlanner({ date, locale }: { date: string; locale: Locale }) {
  const { goals, status, addAction, toggleAction } = useCalendarPlan();
  const [goalId, setGoalId] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const items = planItemsForDate(goals, date);
  const copy = locale === "bn"
    ? { title: "এই দিনের পরিকল্পনা", newTask: "আজকের কাজে যোগ করুন", choose: "একটি লক্ষ্য বেছে নিন", action: "কী করবেন?", add: "কাজ যোগ করুন", empty: "এই দিনের জন্য কোনো কাজ নেই।", noGoals: "দিনের কাজ যোগ করতে আগে একটি লক্ষ্য তৈরি করুন।", open: "লক্ষ্য ও পরিকল্পনা খুলুন", local: "এই ব্রাউজারে সংরক্ষিত", synced: "অ্যাকাউন্টে সিঙ্ক হয়েছে", offline: "অফলাইনে সংরক্ষিত · সংযোগ ফিরলে সিঙ্ক হবে", error: "সিঙ্ক হয়নি · আবার চেষ্টা করুন", syncing: "পরিকল্পনা সিঙ্ক হচ্ছে…" }
    : { title: "Your plan for this day", newTask: "Add work to this day", choose: "Choose a goal", action: "What will you work on?", add: "Add task", empty: "No work planned for this day yet.", noGoals: "Create a goal first to connect this day's work to it.", open: "Open goals and planning", local: "Saved in this browser", synced: "Synced to your account", offline: "Saved offline · sync resumes when connected", error: "Not synced · please try again", syncing: "Syncing plan…" };
  const syncLabel = status === "synced" ? copy.synced : status === "offline" ? copy.offline : status === "error" ? copy.error : status === "local" ? copy.local : copy.syncing;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedGoalId = goals.some((goal) => goal.id === goalId) ? goalId : goals[0]?.id;
    if (!selectedGoalId || !title.trim()) {
      setError(locale === "bn" ? "লক্ষ্য বেছে নিয়ে কাজের নাম লিখুন।" : "Choose a goal and enter a task.");
      return;
    }
    if (addAction(selectedGoalId, title.trim(), date)) {
      setTitle("");
      setError("");
    } else setError(locale === "bn" ? "ব্রাউজারে সংরক্ষণ করা যায়নি।" : "Could not save in this browser.");
  }

  return <section className={`daywise-calendar-planner ${locale === "bn" ? "daywise-bangla" : ""}`} aria-labelledby="daywise-calendar-planner-title">
    <div className="daywise-calendar-planner-heading"><div><p className="daywise-eyebrow">{locale === "bn" ? "ব্যক্তিগত পরিকল্পনা" : "YOUR PERSONAL PLAN"}</p><h2 id="daywise-calendar-planner-title">{copy.title}</h2></div><span role="status" aria-live="polite">{syncLabel}</span></div>
    {items.length ? <ul className="daywise-calendar-task-list">{items.map((item) => <li key={item.id} className={item.done ? "is-done" : ""}>
      {item.kind === "action" ? <label><input type="checkbox" checked={item.done} onChange={() => toggleAction(item.id, date)} /><span><strong>{item.title}</strong><small>{item.goalTitle}</small></span></label> : <div className="daywise-calendar-goal-date"><span aria-hidden="true">◷</span><span><strong>{item.title}</strong><small>{locale === "bn" ? "লক্ষ্যের শেষ তারিখ" : "Goal deadline"}</small></span></div>}
    </li>)}</ul> : <p className="daywise-calendar-plan-empty">{copy.empty}</p>}
    {goals.length ? <form className="daywise-calendar-task-form" onSubmit={submit}>
      <label><span className="daywise-visually-hidden">{copy.choose}</span><select value={goals.some((goal) => goal.id === goalId) ? goalId : goals[0]?.id ?? ""} onChange={(event) => setGoalId(event.target.value)} aria-label={copy.choose}>{goals.map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}</select></label>
      <label><span className="daywise-visually-hidden">{copy.action}</span><input maxLength={500} value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} placeholder={copy.action} aria-label={copy.action} /></label>
      <button className="button button-dark" type="submit">{copy.add}<span aria-hidden="true">＋</span></button>
      {error && <span className="daywise-plan-error" role="alert">{error}</span>}
    </form> : <div className="daywise-calendar-plan-empty"><p>{copy.noGoals}</p><Link href="/plan">{copy.open} <span aria-hidden="true">↗</span></Link></div>}
  </section>;
}
