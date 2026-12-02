"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { Header, SiteFooter, SkipLink, type Locale } from "@/components/calendar/calendar-app";

const storageKey = "daywise-local-plan-v1";
const planEvent = "daywise-plan-change";
type Action = { id: string; title: string; done: boolean };
type Goal = { id: string; title: string; outcome: string; horizon: string; targetDate: string; actions: Action[] };
const emptyGoals: Goal[] = [];
let cachedRaw: string | null | undefined;
let cachedGoals: Goal[] = emptyGoals;

const words = {
  en: {
    title: "A plan that starts with you.", intro: "Choose one meaningful outcome, then give it a next step you can actually do. Keep the plan flexible as your week changes.",
    privacy: "Private to this browser", privacyBody: "Your goals and actions stay in this browser's local storage. They are not sent to Daywise's database and do not require an account. Clearing browser site data will remove this plan.",
    goalHeading: "Add a long-term goal", goalLabel: "What do you want to make progress on?", outcomeLabel: "What would progress look like?", horizonLabel: "Planning horizon", targetLabel: "Target date (optional)",
    horizons: ["Long term", "This year", "This quarter", "This month"], addGoal: "Add goal", goals: "Your goals", empty: "Your goals will appear here. Start with one outcome that matters to you.",
    nextStep: "Next actions", actionLabel: "A small, clear action", addAction: "Add action", remove: "Remove goal", completed: "Completed", saved: "Saved in this browser", saveError: "This browser could not save your plan. Check available storage and try again.",
    guideEyebrow: "A PRACTICAL NEXT STEP", guideTitle: "Sort tasks before you schedule them.", guideBody: "The Eisenhower Matrix can help separate urgent work from important progress. Learn the four categories, then choose what deserves a place in your week.", guideLink: "Read the Eisenhower Matrix guide", back: "Back to the calendar", noDate: "No target date set",
  },
  bn: {
    title: "আপনার সময় থেকেই শুরু হোক পরিকল্পনা।", intro: "একটি গুরুত্বপূর্ণ লক্ষ্য বেছে নিন, তারপর বাস্তবে করা যায় এমন একটি পরবর্তী পদক্ষেপ লিখুন। সপ্তাহের পরিস্থিতি বদলালে পরিকল্পনাও বদলান।",
    privacy: "এই ব্রাউজারেই ব্যক্তিগত", privacyBody: "আপনার লক্ষ্য ও কাজ এই ব্রাউজারের লোকাল স্টোরেজে থাকবে। এগুলো Daywise-এর ডেটাবেজে পাঠানো হয় না, অ্যাকাউন্টও লাগে না। ব্রাউজারের সাইট ডেটা মুছলে এই পরিকল্পনাও মুছে যাবে।",
    goalHeading: "দীর্ঘমেয়াদি লক্ষ্য যোগ করুন", goalLabel: "কোন বিষয়ে এগোতে চান?", outcomeLabel: "অগ্রগতি হলে তা কেমন দেখাবে?", horizonLabel: "পরিকল্পনার সময়সীমা", targetLabel: "লক্ষ্য তারিখ (ঐচ্ছিক)",
    horizons: ["দীর্ঘমেয়াদি", "এই বছর", "এই ত্রৈমাসিক", "এই মাস"], addGoal: "লক্ষ্য যোগ করুন", goals: "আপনার লক্ষ্য", empty: "আপনার লক্ষ্য এখানে দেখা যাবে। আপনার কাছে গুরুত্বপূর্ণ একটি ফলাফল দিয়ে শুরু করুন।",
    nextStep: "পরবর্তী কাজ", actionLabel: "ছোট ও স্পষ্ট একটি কাজ", addAction: "কাজ যোগ করুন", remove: "লক্ষ্য মুছুন", completed: "সম্পন্ন", saved: "এই ব্রাউজারে সংরক্ষিত", saveError: "এই ব্রাউজারে পরিকল্পনা সংরক্ষণ করা যায়নি। স্টোরেজ খালি আছে কি না দেখে আবার চেষ্টা করুন।",
    guideEyebrow: "পরবর্তী ব্যবহারিক ধাপ", guideTitle: "সময়সূচি তৈরির আগে কাজ বাছুন।", guideBody: "আইজেনহাওয়ার ম্যাট্রিক্স জরুরি কাজ ও গুরুত্বপূর্ণ অগ্রগতিকে আলাদা করতে সাহায্য করে। চারটি বিভাগ জেনে নিন, তারপর সপ্তাহে কোন কাজের জায়গা হবে ঠিক করুন।", guideLink: "আইজেনহাওয়ার ম্যাট্রিক্স গাইড পড়ুন", back: "ক্যালেন্ডারে ফিরুন", noDate: "লক্ষ্য তারিখ নির্ধারণ করা হয়নি",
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

function isAction(value: unknown): value is Action {
  if (!value || typeof value !== "object") return false;
  const action = value as Record<string, unknown>;
  return typeof action.id === "string" && typeof action.title === "string" && typeof action.done === "boolean";
}

function isGoal(value: unknown): value is Goal {
  if (!value || typeof value !== "object") return false;
  const goal = value as Record<string, unknown>;
  return typeof goal.id === "string" && typeof goal.title === "string" && typeof goal.outcome === "string" &&
    typeof goal.horizon === "string" && typeof goal.targetDate === "string" &&
    Array.isArray(goal.actions) && goal.actions.every(isAction);
}

function parseGoals(saved: string | null): Goal[] {
  if (!saved) return emptyGoals;
  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) return emptyGoals;
  return parsed.filter(isGoal);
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
  const next = update(getGoalsSnapshot());
  const raw = JSON.stringify(next);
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
  const [title, setTitle] = useState("");
  const [outcome, setOutcome] = useState("");
  const [horizon, setHorizon] = useState(0);
  const [targetDate, setTargetDate] = useState("");
  const [goalError, setGoalError] = useState("");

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
    const saved = updateGoals((current) => [...current, { id: createId(), title: cleanTitle, outcome: outcome.trim(), horizon: t.horizons[horizon], targetDate, actions: [] }]);
    setSaveError(!saved);
    if (!saved) return;
    setTitle("");
    setOutcome("");
    setTargetDate("");
    setGoalError("");
  }

  function addAction(goalId: string, actionTitle: string) {
    const cleanTitle = actionTitle.trim();
    if (!cleanTitle) return false;
    const saved = updateGoals((current) => current.map((goal) => goal.id === goalId
      ? { ...goal, actions: [...goal.actions, { id: createId(), title: cleanTitle, done: false }] }
      : goal));
    setSaveError(!saved);
    return saved;
  }

  function toggleAction(goalId: string, actionId: string) {
    const saved = updateGoals((current) => current.map((goal) => goal.id === goalId
      ? { ...goal, actions: goal.actions.map((action) => action.id === actionId ? { ...action, done: !action.done } : action) }
      : goal));
    setSaveError(!saved);
  }

  return <div className={`daywise-calendar daywise-plan-page ${locale === "bn" ? "daywise-bangla" : ""}`}>
    <SkipLink locale={locale} />
    <Header locale={locale} setLocale={setLocale} active="plan" />
    <main id="main-content">
      <section className="daywise-plan-hero">
        <p className="daywise-eyebrow"><span>DAYWISE / PLAN</span>{t.privacy}</p>
        <h1>{t.title}</h1>
        <p className="daywise-plan-intro">{t.intro}</p>
      </section>
      <section className="daywise-plan-content" aria-label={t.goals}>
        <aside className="daywise-plan-privacy"><span aria-hidden="true">◌</span><div><strong>{t.privacy}</strong><p>{t.privacyBody}</p></div></aside>
        <form className="daywise-plan-form" onSubmit={addGoal}>
          <p className="daywise-eyebrow"><span>01</span>{t.goalHeading}</p>
          <label>{t.goalLabel}<input required maxLength={120} value={title} onChange={(event) => { setTitle(event.target.value); setGoalError(""); }} aria-invalid={Boolean(goalError)} aria-describedby={goalError ? "daywise-goal-error" : undefined} /></label>
          {goalError && <span className="daywise-plan-error" id="daywise-goal-error" role="alert">{goalError}</span>}
          <label>{t.outcomeLabel}<textarea maxLength={280} rows={3} value={outcome} onChange={(event) => setOutcome(event.target.value)} /></label>
          <div className="daywise-plan-fields">
            <label>{t.horizonLabel}<select value={horizon} onChange={(event) => setHorizon(Number(event.target.value))}>{t.horizons.map((option, index) => <option key={option} value={index}>{option}</option>)}</select></label>
            <label>{t.targetLabel}<input type="date" value={targetDate} onChange={(event) => setTargetDate(event.target.value)} /></label>
          </div>
          <button className="button button-dark" type="submit">{t.addGoal}<span aria-hidden="true">↗</span></button>
        </form>
        <section className="daywise-plan-goals">
          <div className="daywise-section-heading"><div><p className="daywise-eyebrow"><span>02</span>{t.goals}</p><h2>{t.nextStep}<i>.</i></h2></div><span className="daywise-plan-save" role="status">{saveError ? t.saveError : goals.length ? t.saved : ""}</span></div>
          {goals.length ? <div className="daywise-plan-goal-list">{goals.map((goal) => <GoalCard key={goal.id} goal={goal} locale={locale} onAddAction={addAction} onToggleAction={toggleAction} onRemove={() => setSaveError(!updateGoals((current) => current.filter((item) => item.id !== goal.id)))} />)}</div> : <p className="daywise-plan-empty">{t.empty}</p>}
        </section>
        <aside className="daywise-plan-guide">
          <div><p className="daywise-eyebrow"><span>03</span>{t.guideEyebrow}</p><h2>{t.guideTitle}</h2><p>{t.guideBody}</p></div>
          <Link className="daywise-text-link" href="/blog/eisenhower-matrix">{t.guideLink}<span aria-hidden="true">↗</span></Link>
        </aside>
      </section>
      <p className="daywise-plan-footnote">{saveError ? t.saveError : goals.length ? t.saved : ""}</p>
    </main>
    <SiteFooter locale={locale} />
  </div>;
}

function GoalCard({ goal, locale, onAddAction, onToggleAction, onRemove }: {
  goal: Goal;
  locale: Locale;
  onAddAction: (goalId: string, title: string) => boolean;
  onToggleAction: (goalId: string, actionId: string) => void;
  onRemove: () => void;
}) {
  const t = words[locale];
  const [actionTitle, setActionTitle] = useState("");
  const [error, setError] = useState(false);
  function submitAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onAddAction(goal.id, actionTitle)) setActionTitle("");
    else setError(true);
  }

  return <article className="daywise-plan-goal">
    <div className="daywise-plan-goal-heading"><div><span className="daywise-eyebrow">{goal.horizon}{goal.targetDate ? ` · ${goal.targetDate}` : ` · ${t.noDate}`}</span><h3>{goal.title}</h3></div><button type="button" className="daywise-plan-remove" onClick={onRemove}>{t.remove}</button></div>
    {goal.outcome && <p className="daywise-plan-outcome">{goal.outcome}</p>}
    <form className="daywise-plan-action-form" onSubmit={submitAction}>
      <label className="daywise-visually-hidden" htmlFor={`action-${goal.id}`}>{t.actionLabel}</label>
      <input id={`action-${goal.id}`} maxLength={120} value={actionTitle} onChange={(event) => { setActionTitle(event.target.value); setError(false); }} placeholder={t.actionLabel} aria-invalid={error} />
      <button className="button button-dark" type="submit">{t.addAction}</button>
    </form>
    {error && <span className="daywise-plan-error" role="alert">{locale === "bn" ? "কাজের নাম লিখুন।" : "Enter an action first."}</span>}
    {goal.actions.length > 0 && <ul className="daywise-plan-actions">{goal.actions.map((action) => <li key={action.id} className={action.done ? "is-done" : ""}>
      <label><input type="checkbox" checked={action.done} onChange={() => onToggleAction(goal.id, action.id)} /><span>{action.title}</span><small>{action.done ? t.completed : ""}</small></label>
    </li>)}</ul>}
  </article>;
}
