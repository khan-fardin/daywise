"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Header, SiteFooter, SkipLink, type Locale } from "@/components/calendar/calendar-app";
import { LOCAL_PLAN_SCHEMA_VERSION, type LocalPlanAction as Action, type LocalPlanGoal as Goal, type LocalPlanMilestone as Milestone, type LocalPlanPeriod as PlanningPeriod } from "@/domain/planning";

const storageKey = "daywise-local-plan-v1";
const syncMetaKey = "daywise-plan-sync-meta-v1";
const planEvent = "daywise-plan-change";
const emptyGoals: Goal[] = [];
let cachedRaw: string | null | undefined;
let cachedGoals: Goal[] = emptyGoals;

const words = {
  en: {
    title: "Start with the year. Plan one step at a time.", intro: "Set a big goal, break it into monthly or weekly milestones, then add actions to specific days.",
    privacy: "Saved in this browser. No account needed.", privacyBody: "Sign in to back up your plan and sync it across your devices.",
    goalHeading: "1. Add a goal", goalLabel: "What do you want to achieve?", outcomeLabel: "What will success look like?", horizonLabel: "Time frame", targetLabel: "Target date",
    details: "Optional details", horizons: ["Long term", "This year", "This quarter", "This month"], addGoal: "Add big goal", goals: "Your goals", empty: "No goals yet. Add one above to start planning.",
    milestones: "Milestones", milestoneLabel: "What do you want to achieve?", periodLabel: "Plan for", month: "Month", week: "Week", addMilestone: "Add milestone", noMilestones: "Break this goal into a monthly or weekly milestone.",
    nextStep: "Daily actions", actionLabel: "What will you do?", taskDate: "Choose a day", addAction: "Add action", remove: "Remove", completed: "Done", saved: "Saved in this browser", saveError: "Could not save. Check your browser storage and try again.", legacyActions: "Goal actions",
    guideTitle: "Need help choosing what to do first?", guideLink: "Read the Eisenhower Matrix guide", noDate: "No date",
    syncLocal: "Saved in this browser · sign in to sync", syncWorking: "Syncing your plan…", syncDone: "Saved on this device and synced to your account", syncOffline: "Saved here · sync will resume when you’re online", syncError: "Saved here · account sync needs attention", signIn: "Sign in to sync",
  },
  bn: {
    syncLocal: "এই ব্রাউজারে সংরক্ষিত · সিঙ্ক করতে সাইন ইন করুন", syncWorking: "পরিকল্পনা সিঙ্ক হচ্ছে…", syncDone: "এই ডিভাইসে সংরক্ষিত এবং অ্যাকাউন্টে সিঙ্ক হয়েছে", syncOffline: "এখানে সংরক্ষিত · অনলাইনে এলে সিঙ্ক হবে", syncError: "এখানে সংরক্ষিত · অ্যাকাউন্ট সিঙ্কে সমস্যা হয়েছে", signIn: "সিঙ্ক করতে সাইন ইন করুন",
    title: "বছর দিয়ে শুরু করুন, ধাপে ধাপে পরিকল্পনা করুন।", intro: "বড় লক্ষ্য ঠিক করুন, মাসিক বা সাপ্তাহিক মাইলফলকে ভাগ করুন, তারপর নির্দিষ্ট দিনে করণীয় যোগ করুন।",
    privacy: "এই ব্রাউজারে সংরক্ষিত। অ্যাকাউন্ট ছাড়াও ব্যবহার করা যায়।", privacyBody: "সাইন ইন করলে পরিকল্পনাটি অ্যাকাউন্টে ব্যাকআপ হবে এবং ডিভাইসগুলোতে সিঙ্ক হবে।",
    goalHeading: "১. লক্ষ্য যোগ করুন", goalLabel: "কী অর্জন করতে চান?", outcomeLabel: "সাফল্য কেমন হবে?", horizonLabel: "সময়সীমা", targetLabel: "লক্ষ্য তারিখ",
    details: "ঐচ্ছিক তথ্য", horizons: ["দীর্ঘমেয়াদি", "এই বছর", "এই ত্রৈমাসিক", "এই মাস"], addGoal: "বড় লক্ষ্য যোগ করুন", goals: "আপনার লক্ষ্য", empty: "এখনও কোনো লক্ষ্য নেই। পরিকল্পনা শুরু করতে উপরে একটি লক্ষ্য যোগ করুন।",
    milestones: "মাইলফলক", milestoneLabel: "কী অর্জন করতে চান?", periodLabel: "পরিকল্পনার সময়", month: "মাস", week: "সপ্তাহ", addMilestone: "মাইলফলক যোগ করুন", noMilestones: "লক্ষ্যটিকে মাসিক বা সাপ্তাহিক মাইলফলকে ভাগ করুন।",
    nextStep: "দৈনিক কাজ", actionLabel: "কী করবেন?", taskDate: "দিন বেছে নিন", addAction: "কাজ যোগ করুন", remove: "মুছুন", completed: "সম্পন্ন", saved: "এই ব্রাউজারে সংরক্ষিত", saveError: "সংরক্ষণ করা যায়নি। ব্রাউজারের স্টোরেজ পরীক্ষা করে আবার চেষ্টা করুন।", legacyActions: "লক্ষ্যের কাজ",
    guideTitle: "কোন কাজটি আগে করবেন বুঝতে সমস্যা হচ্ছে?", guideLink: "আইজেনহাওয়ার ম্যাট্রিক্স গাইড পড়ুন", noDate: "তারিখ নেই",
  },
} as const;

function readLocale(): Locale {
  return window.localStorage.getItem("daywise-calendar-locale") === "bn" ? "bn" : "en";
}

function subscribeLocale(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("daywise-locale-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("daywise-locale-change", callback);
  };
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function localDateValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function currentPeriodValue(period: PlanningPeriod) {
  const today = new Date();
  if (period === "month") return localDateValue().slice(0, 7);
  const utcDate = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const weekDay = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - weekDay);
  const weekYear = utcDate.getUTCFullYear();
  const week = Math.ceil((((utcDate.getTime() - Date.UTC(weekYear, 0, 1)) / 86400000) + 1) / 7);
  return `${weekYear}-W${String(week).padStart(2, "0")}`;
}

function isAction(value: unknown): value is Action {
  if (!value || typeof value !== "object") return false;
  const action = value as Record<string, unknown>;
  return typeof action.id === "string" && typeof action.title === "string" && typeof action.done === "boolean" &&
    (action.targetDate === undefined || typeof action.targetDate === "string") &&
    (action.updatedAt === undefined || typeof action.updatedAt === "string");
}

function isMilestone(value: unknown): value is Milestone {
  if (!value || typeof value !== "object") return false;
  const milestone = value as Record<string, unknown>;
  return typeof milestone.id === "string" && typeof milestone.title === "string" &&
    (milestone.period === "month" || milestone.period === "week") && typeof milestone.periodValue === "string" &&
    Array.isArray(milestone.actions) && milestone.actions.every(isAction);
}

function isGoal(value: unknown): value is Goal {
  if (!value || typeof value !== "object") return false;
  const goal = value as Record<string, unknown>;
  return typeof goal.id === "string" && typeof goal.title === "string" && typeof goal.outcome === "string" &&
    typeof goal.horizon === "string" && typeof goal.targetDate === "string" &&
    Array.isArray(goal.actions) && goal.actions.every(isAction) &&
    (goal.milestones === undefined || (Array.isArray(goal.milestones) && goal.milestones.every(isMilestone)));
}

function parseGoals(saved: string | null): Goal[] {
  if (!saved) return emptyGoals;
  const parsed: unknown = JSON.parse(saved);
  if (Array.isArray(parsed)) return parsed.filter(isGoal);
  if (!parsed || typeof parsed !== "object") return emptyGoals;
  const document = parsed as { schemaVersion?: unknown; goals?: unknown };
  if (document.schemaVersion !== LOCAL_PLAN_SCHEMA_VERSION || !Array.isArray(document.goals)) return emptyGoals;
  return document.goals.filter(isGoal);
}

type SyncMeta = { accountId?: string; deletedGoalIds: string[] };
type SyncDocument = { schemaVersion: typeof LOCAL_PLAN_SCHEMA_VERSION; goals: Goal[]; deletedGoalIds: string[] };
type SyncStatus = "local" | "syncing" | "synced" | "offline" | "error";

function readSyncMeta(): SyncMeta {
  try {
    const value = JSON.parse(window.localStorage.getItem(syncMetaKey) ?? "null") as Partial<SyncMeta> | null;
    return {
      accountId: typeof value?.accountId === "string" ? value.accountId : undefined,
      deletedGoalIds: Array.isArray(value?.deletedGoalIds) ? value.deletedGoalIds.filter((id): id is string => typeof id === "string") : [],
    };
  } catch {
    return { deletedGoalIds: [] };
  }
}

function writeSyncMeta(meta: SyncMeta) {
  try { window.localStorage.setItem(syncMetaKey, JSON.stringify(meta)); } catch { /* The local plan remains available. */ }
}

function mergeActions(local: Action[], remote: Action[]) {
  const byId = new Map(remote.map((action) => [action.id, action]));
  for (const action of local) {
    const prior = byId.get(action.id);
    if (!prior) byId.set(action.id, action);
    else {
      const localTime = action.updatedAt ? Date.parse(action.updatedAt) : 0;
      const remoteTime = prior.updatedAt ? Date.parse(prior.updatedAt) : 0;
      byId.set(action.id, { ...prior, ...(localTime >= remoteTime ? action : prior) });
    }
  }
  return [...byId.values()];
}

function mergeGoals(local: Goal[], remote: Goal[], deletedGoalIds: string[]) {
  const deleted = new Set(deletedGoalIds);
  const byId = new Map(remote.filter((goal) => !deleted.has(goal.id)).map((goal) => [goal.id, goal]));
  for (const goal of local) {
    if (deleted.has(goal.id)) continue;
    const prior = byId.get(goal.id);
    if (!prior) {
      byId.set(goal.id, goal);
      continue;
    }
    const remoteMilestones = prior.milestones ?? [];
    const localMilestones = goal.milestones ?? [];
    const milestonesById = new Map(remoteMilestones.map((milestone) => [milestone.id, milestone]));
    for (const milestone of localMilestones) {
      const existing = milestonesById.get(milestone.id);
      milestonesById.set(milestone.id, existing
        ? { ...existing, ...milestone, actions: mergeActions(milestone.actions, existing.actions) }
        : milestone);
    }
    byId.set(goal.id, {
      ...prior,
      ...goal,
      actions: mergeActions(goal.actions, prior.actions),
      milestones: [...milestonesById.values()],
    });
  }
  return [...byId.values()];
}

function readStoredDocument(value: unknown): SyncDocument {
  if (!value || typeof value !== "object") return { schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals: [], deletedGoalIds: [] };
  const document = value as { schemaVersion?: unknown; goals?: unknown; deletedGoalIds?: unknown };
  return {
    schemaVersion: LOCAL_PLAN_SCHEMA_VERSION,
    goals: parseGoals(JSON.stringify({ schemaVersion: document.schemaVersion, goals: document.goals })),
    deletedGoalIds: Array.isArray(document.deletedGoalIds)
      ? document.deletedGoalIds.filter((id): id is string => typeof id === "string")
      : [],
  };
}

function replaceLocalGoals(goals: Goal[]) {
  const raw = JSON.stringify({ schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals });
  try {
    window.localStorage.setItem(storageKey, raw);
    cachedRaw = raw;
    cachedGoals = goals;
    window.dispatchEvent(new Event(planEvent));
    return true;
  } catch {
    return false;
  }
}

function getGoalsSnapshot() {
  try {
    const raw = window.localStorage.getItem(storageKey);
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

function subscribePlan(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(planEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(planEvent, callback);
  };
}

function updateGoals(update: (current: Goal[]) => Goal[]) {
  const current = getGoalsSnapshot();
  const next = update(current);
  const nextIds = new Set(next.map((goal) => goal.id));
  const meta = readSyncMeta();
  const removedIds = current.filter((goal) => !nextIds.has(goal.id)).map((goal) => goal.id);
  if (removedIds.length) writeSyncMeta({ ...meta, deletedGoalIds: [...new Set([...meta.deletedGoalIds, ...removedIds])] });
  const raw = JSON.stringify({ schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals: next });
  try {
    window.localStorage.setItem(storageKey, raw);
    cachedRaw = raw;
    cachedGoals = next;
    window.dispatchEvent(new Event(planEvent));
    return true;
  } catch {
    return false;
  }
}

export default function LocalPlan() {
  const locale = useSyncExternalStore<Locale>(subscribeLocale, readLocale, () => "en");
  const t = words[locale];
  const goals = useSyncExternalStore(subscribePlan, getGoalsSnapshot, () => emptyGoals);
  const [saveError, setSaveError] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const syncInProgress = useRef(false);
  const syncAgain = useRef(false);
  const syncMounted = useRef(false);
  const [title, setTitle] = useState("");
  const [outcome, setOutcome] = useState("");
  const [horizon, setHorizon] = useState(0);
  const [targetDate, setTargetDate] = useState("");
  const [goalError, setGoalError] = useState("");

  useEffect(() => {
    syncMounted.current = true;
    let debounce: ReturnType<typeof setTimeout> | undefined;

    const synchronize = async () => {
      if (!navigator.onLine) {
        if (syncMounted.current) setSyncStatus("offline");
        return;
      }
      if (syncInProgress.current) {
        syncAgain.current = true;
        return;
      }
      syncInProgress.current = true;
      if (syncMounted.current) setSyncStatus("syncing");

      try {
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const response = await fetch("/api/plan-sync", { method: "GET", cache: "no-store" });
          if (response.status === 401) {
            if (syncMounted.current) setSyncStatus("local");
            return;
          }
          if (!response.ok) throw new Error("Could not load the account plan.");

          const server = await response.json() as { accountId: string; document: unknown; version: number };
          const meta = readSyncMeta();
          const accountChanged = Boolean(meta.accountId && meta.accountId !== server.accountId);
          let localGoals = getGoalsSnapshot();
          let localDeleted = meta.deletedGoalIds;

          if (accountChanged) {
            const previousKey = `${storageKey}:account:${meta.accountId}`;
            const nextKey = `${storageKey}:account:${server.accountId}`;
            try {
              window.localStorage.setItem(previousKey, JSON.stringify({ goals: localGoals, deletedGoalIds: localDeleted }));
              const savedForAccount = JSON.parse(window.localStorage.getItem(nextKey) ?? "null") as { goals?: unknown; deletedGoalIds?: unknown } | null;
              localGoals = Array.isArray(savedForAccount?.goals) ? savedForAccount.goals.filter(isGoal) : [];
              localDeleted = Array.isArray(savedForAccount?.deletedGoalIds)
                ? savedForAccount.deletedGoalIds.filter((id): id is string => typeof id === "string")
                : [];
              replaceLocalGoals(localGoals);
            } catch {
              localGoals = [];
              localDeleted = [];
              replaceLocalGoals([]);
            }
          }

          const remote = readStoredDocument(server.document);
          const deletedGoalIds = [...new Set([...remote.deletedGoalIds, ...localDeleted])];
          const mergedGoals = mergeGoals(localGoals, remote.goals, deletedGoalIds);
          const merged: SyncDocument = { schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals: mergedGoals, deletedGoalIds };
          const remoteComparable = JSON.stringify({ schemaVersion: LOCAL_PLAN_SCHEMA_VERSION, goals: remote.goals, deletedGoalIds: remote.deletedGoalIds });
          const mergedComparable = JSON.stringify(merged);

          if (JSON.stringify(localGoals) !== JSON.stringify(mergedGoals)) replaceLocalGoals(mergedGoals);
          writeSyncMeta({ accountId: server.accountId, deletedGoalIds });

          if (server.document === null && !mergedGoals.length && !deletedGoalIds.length) {
            if (syncMounted.current) setSyncStatus("synced");
            return;
          }
          if (server.document !== null && remoteComparable === mergedComparable) {
            if (syncMounted.current) setSyncStatus("synced");
            return;
          }

          const latestLocal = getGoalsSnapshot();
          const finalGoals = mergeGoals(latestLocal, mergedGoals, deletedGoalIds);
          const finalDocument: SyncDocument = { ...merged, goals: finalGoals };
          if (JSON.stringify(latestLocal) !== JSON.stringify(mergedGoals)) replaceLocalGoals(finalGoals);
          const put = await fetch("/api/plan-sync", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ document: finalDocument, expectedVersion: server.version }),
          });
          if (put.status === 409) continue;
          if (!put.ok) throw new Error("Could not save the account plan.");
          writeSyncMeta({ accountId: server.accountId, deletedGoalIds });
          if (syncMounted.current) setSyncStatus("synced");
          return;
        }
        throw new Error("The plan changed on another device. Try syncing again.");
      } catch {
        if (syncMounted.current) setSyncStatus(navigator.onLine ? "error" : "offline");
      } finally {
        syncInProgress.current = false;
        if (syncAgain.current && syncMounted.current) {
          syncAgain.current = false;
          debounce = setTimeout(() => void synchronize(), 100);
        }
      }
    };

    const onPlanChange = () => {
      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => void synchronize(), 500);
    };
    const onVisibility = () => { if (document.visibilityState === "visible") void synchronize(); };
    const onOnline = () => void synchronize();

    void synchronize();
    window.addEventListener(planEvent, onPlanChange);
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      syncMounted.current = false;
      if (debounce) clearTimeout(debounce);
      window.removeEventListener(planEvent, onPlanChange);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  function setLocale(next: Locale) {
    window.localStorage.setItem("daywise-calendar-locale", next);
    window.dispatchEvent(new Event("daywise-locale-change"));
  }

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function addGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setGoalError(locale === "bn" ? "লক্ষ্যের নাম লিখুন।" : "Enter a goal to continue.");
      return;
    }
    const saved = updateGoals((current) => [...current, { id: createId(), title: cleanTitle, outcome: outcome.trim(), horizon: t.horizons[horizon], targetDate, actions: [], milestones: [] }]);
    setSaveError(!saved);
    if (!saved) return;
    setTitle("");
    setOutcome("");
    setTargetDate("");
    setGoalError("");
  }

  function addMilestone(goalId: string, milestoneTitle: string, period: PlanningPeriod, periodValue: string) {
    const cleanTitle = milestoneTitle.trim();
    if (!cleanTitle || !periodValue) return false;
    const saved = updateGoals((current) => current.map((goal) => goal.id === goalId
      ? { ...goal, milestones: [...(goal.milestones ?? []), { id: createId(), title: cleanTitle, period, periodValue, actions: [] }] }
      : goal));
    setSaveError(!saved);
    return saved;
  }

  function addAction(goalId: string, milestoneId: string, actionTitle: string, targetDate: string) {
    const cleanTitle = actionTitle.trim();
    if (!cleanTitle || !targetDate) return false;
    const saved = updateGoals((current) => current.map((goal) => goal.id === goalId
      ? { ...goal, milestones: (goal.milestones ?? []).map((milestone) => milestone.id === milestoneId
        ? { ...milestone, actions: [...milestone.actions, { id: createId(), title: cleanTitle, done: false, targetDate }] }
        : milestone) }
      : goal));
    setSaveError(!saved);
    return saved;
  }

  function toggleAction(goalId: string, milestoneId: string | undefined, actionId: string) {
    const saved = updateGoals((current) => current.map((goal) => goal.id === goalId
      ? milestoneId
        ? { ...goal, milestones: (goal.milestones ?? []).map((milestone) => milestone.id === milestoneId
          ? { ...milestone, actions: milestone.actions.map((action) => action.id === actionId ? { ...action, done: !action.done, updatedAt: new Date().toISOString() } : action) }
          : milestone) }
        : { ...goal, actions: goal.actions.map((action) => action.id === actionId ? { ...action, done: !action.done, updatedAt: new Date().toISOString() } : action) }
      : goal));
    setSaveError(!saved);
  }

  return <div className={`daywise-calendar daywise-plan-page ${locale === "bn" ? "daywise-bangla" : ""}`}>
    <SkipLink locale={locale} />
    <Header locale={locale} setLocale={setLocale} active="plan" />
    <main id="main-content">
      <section className="daywise-plan-hero">
        <p className="daywise-eyebrow"><span>A BIG CALENDAR / PLAN</span></p>
        <h1>{t.title}</h1>
        <p className="daywise-plan-intro">{t.intro}</p>
        <p className="daywise-plan-private">{t.privacy} <span aria-hidden="true">·</span> {t.privacyBody}</p>
        <p className="daywise-plan-sync" role="status" aria-live="polite">{syncStatus === "local" ? t.syncLocal : syncStatus === "syncing" ? t.syncWorking : syncStatus === "synced" ? t.syncDone : syncStatus === "offline" ? t.syncOffline : t.syncError}{syncStatus === "local" && <> <Link href="/auth?returnTo=%2Fplan">{t.signIn}</Link></>}</p>
      </section>
      <section className="daywise-plan-content" aria-label={t.goals}>
        <form className="daywise-plan-form" onSubmit={addGoal}>
          <p className="daywise-eyebrow">{t.goalHeading}</p>
          <label>{t.goalLabel}<input required maxLength={120} value={title} onChange={(event) => { setTitle(event.target.value); setGoalError(""); }} aria-invalid={Boolean(goalError)} aria-describedby={goalError ? "daywise-goal-error" : undefined} /></label>
          {goalError && <span className="daywise-plan-error" id="daywise-goal-error" role="alert">{goalError}</span>}
          <details className="daywise-plan-details">
            <summary>{t.details}</summary>
            <label>{t.outcomeLabel}<textarea maxLength={280} rows={2} value={outcome} onChange={(event) => setOutcome(event.target.value)} /></label>
            <div className="daywise-plan-fields">
              <label>{t.horizonLabel}<select value={horizon} onChange={(event) => setHorizon(Number(event.target.value))}>{t.horizons.map((option, index) => <option key={option} value={index}>{option}</option>)}</select></label>
              <label>{t.targetLabel}<input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} /></label>
            </div>
          </details>
          <button className="button button-dark" type="submit">{t.addGoal}<span aria-hidden="true">↗</span></button>
        </form>
        <section className="daywise-plan-goals">
          <div className="daywise-section-heading"><h2>{t.goals}</h2><span className="daywise-plan-save" role="status">{saveError ? t.saveError : goals.length ? t.saved : ""}</span></div>
          {goals.length ? <div className="daywise-plan-goal-list">{goals.map((goal) => <GoalCard key={goal.id} goal={goal} locale={locale} onAddMilestone={addMilestone} onAddAction={addAction} onToggleAction={toggleAction} onRemove={() => setSaveError(!updateGoals((current) => current.filter((item) => item.id !== goal.id)))} />)}</div> : <p className="daywise-plan-empty">{t.empty}</p>}
        </section>
        <aside className="daywise-plan-guide">
          <h2>{t.guideTitle}</h2>
          <Link className="daywise-text-link" href="/blog/eisenhower-matrix">{t.guideLink}<span aria-hidden="true">↗</span></Link>
        </aside>
      </section>
    </main>
    <SiteFooter locale={locale} />
  </div>;
}

function GoalCard({ goal, locale, onAddMilestone, onAddAction, onToggleAction, onRemove }: {
  goal: Goal;
  locale: Locale;
  onAddMilestone: (goalId: string, title: string, period: PlanningPeriod, periodValue: string) => boolean;
  onAddAction: (goalId: string, milestoneId: string, title: string, targetDate: string) => boolean;
  onToggleAction: (goalId: string, milestoneId: string | undefined, actionId: string) => void;
  onRemove: () => void;
}) {
  const t = words[locale];
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [period, setPeriod] = useState<PlanningPeriod>("month");
  const [periodValue, setPeriodValue] = useState(() => currentPeriodValue("month"));
  const [milestoneError, setMilestoneError] = useState(false);

  function submitMilestone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onAddMilestone(goal.id, milestoneTitle, period, periodValue)) {
      setMilestoneTitle("");
      setMilestoneError(false);
    } else setMilestoneError(true);
  }

  function changePeriod(nextPeriod: PlanningPeriod) {
    setPeriod(nextPeriod);
    setPeriodValue(currentPeriodValue(nextPeriod));
  }

  const periodLabel = period === "month" ? t.month : t.week;

  return <article className="daywise-plan-goal">
    <div className="daywise-plan-goal-heading"><div><span className="daywise-eyebrow">{goal.horizon}{goal.targetDate ? ` · ${goal.targetDate}` : ` · ${t.noDate}`}</span><h3>{goal.title}</h3></div><button type="button" className="daywise-plan-remove" onClick={onRemove}>{t.remove}</button></div>
    {goal.outcome && <p className="daywise-plan-outcome">{goal.outcome}</p>}

    {goal.actions.length > 0 && <section className="daywise-plan-legacy-actions" aria-label={t.legacyActions}>
      <h4>{t.legacyActions}</h4>
      <ul className="daywise-plan-actions">{goal.actions.map((action) => <li key={action.id} className={action.done ? "is-done" : ""}>
        <label><input type="checkbox" checked={action.done} onChange={() => onToggleAction(goal.id, undefined, action.id)} /><span>{action.title}</span><small>{action.done ? t.completed : ""}</small></label>
      </li>)}</ul>
    </section>}

    <section className="daywise-plan-milestones" aria-label={t.milestones}>
      <h4>{t.milestones}</h4>
      {goal.milestones?.length ? <div className="daywise-plan-milestone-list">{goal.milestones.map((milestone) => <MilestoneCard key={milestone.id} goalId={goal.id} milestone={milestone} locale={locale} onAddAction={onAddAction} onToggleAction={onToggleAction} />)}</div> : <p className="daywise-plan-no-milestones">{t.noMilestones}</p>}
      <form className="daywise-plan-milestone-form" onSubmit={submitMilestone}>
        <label>{t.milestoneLabel}<input required maxLength={120} value={milestoneTitle} onChange={(event) => { setMilestoneTitle(event.target.value); setMilestoneError(false); }} aria-invalid={milestoneError} /></label>
        <div className="daywise-plan-fields">
          <label>{t.periodLabel}<select value={period} onChange={(event) => changePeriod(event.target.value as PlanningPeriod)}><option value="month">{t.month}</option><option value="week">{t.week}</option></select></label>
          <label>{periodLabel}<input required type={period} value={periodValue} onChange={(event) => setPeriodValue(event.target.value)} /></label>
        </div>
        {milestoneError && <span className="daywise-plan-error" role="alert">{locale === "bn" ? "মাইলফলকের নাম ও সময় লিখুন।" : "Add a milestone name and period."}</span>}
        <button className="button button-light" type="submit">{t.addMilestone}</button>
      </form>
    </section>
  </article>;
}

function MilestoneCard({ goalId, milestone, locale, onAddAction, onToggleAction }: {
  goalId: string;
  milestone: Milestone;
  locale: Locale;
  onAddAction: (goalId: string, milestoneId: string, title: string, targetDate: string) => boolean;
  onToggleAction: (goalId: string, milestoneId: string | undefined, actionId: string) => void;
}) {
  const t = words[locale];
  const [actionTitle, setActionTitle] = useState("");
  const [targetDate, setTargetDate] = useState(() => localDateValue());
  const [error, setError] = useState(false);

  function submitAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onAddAction(goalId, milestone.id, actionTitle, targetDate)) {
      setActionTitle("");
      setError(false);
    }
    else setError(true);
  }

  return <article className="daywise-plan-milestone">
    <div className="daywise-plan-milestone-heading"><h5>{milestone.title}</h5><span>{milestone.period === "month" ? t.month : t.week} · {milestone.periodValue}</span></div>
    <p className="daywise-plan-next-label">{t.nextStep}</p>
    <form className="daywise-plan-action-form" onSubmit={submitAction}>
      <label className="daywise-visually-hidden" htmlFor={`action-${milestone.id}`}>{t.actionLabel}</label>
      <input id={`action-${milestone.id}`} required maxLength={120} value={actionTitle} onChange={(event) => { setActionTitle(event.target.value); setError(false); }} placeholder={t.actionLabel} aria-invalid={error} />
      <label className="daywise-visually-hidden" htmlFor={`date-${milestone.id}`}>{t.taskDate}</label>
      <input id={`date-${milestone.id}`} required type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} />
      <button className="button button-dark" type="submit">{t.addAction}</button>
    </form>
    {error && <span className="daywise-plan-error" role="alert">{locale === "bn" ? "কাজ ও তারিখ লিখুন।" : "Add an action and choose a day."}</span>}
    {milestone.actions.length > 0 && <ul className="daywise-plan-actions">{milestone.actions.map((action) => <li key={action.id} className={action.done ? "is-done" : ""}>
      <label><input type="checkbox" checked={action.done} onChange={() => onToggleAction(goalId, milestone.id, action.id)} /><span>{action.title}</span><time dateTime={action.targetDate}>{action.targetDate}</time><small>{action.done ? t.completed : ""}</small></label>
    </li>)}</ul>}
  </article>;
}
