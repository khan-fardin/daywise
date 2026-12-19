"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Reveal from "@/components/site/reveal";
import BrandLogo from "@/components/brand/brand-logo";
import { CalendarDayPlanner, planItemsForDate, planItemsForMonth, useCalendarPlan } from "@/components/planning/calendar-plan";
import {
  dateKey,
  daysInMonth,
  formatDate,
  calendarPath,
  calendarYears,
  governmentHolidaysFor,
  hasPublishedHolidayCalendar,
  holidaysOn,
  isSupportedCalendarYear,
  localDigits,
  monthNames,
  sundayFirstOffset,
} from "../../domain/calendar";

export type Locale = "en" | "bn";
type CalendarView = { type: "year"; year: number } | { type: "months"; year: number } | { type: "month"; month: number; year: number } | { type: "day"; month: number; day: number; year: number };
const localeStorageKey = "daywise-calendar-locale";

function getLocaleSnapshot(): Locale {
  const saved = window.localStorage.getItem(localeStorageKey) ?? window.localStorage.getItem("boro-calendar-locale");
  return saved === "bn" ? "bn" : "en";
}

function subscribeToLocale(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("daywise-locale-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("daywise-locale-change", callback);
  };
}

const copy = {
  en: {
    year: "Year at a glance", yearTitle: "Make room for what matters.",
    yearIntro: "A clear view of the year ahead, grounded in Bangladesh’s 2027 government calendar.",
    months: "The months", official: "Official holidays", general: "General holiday", executive: "Executive order",
    weekend: "Weekly weekend", dayOff: "government holiday dates", notice: "Moon-sighting dates are subject to confirmation.",
    backYear: "All months", monthView: "Month view", dayView: "Day view", previous: "Previous month", next: "Next month",
    plan: "A month to shape", monthIntro: "A steady view of the days ahead. Choose a date to open its daily page.",
    day: "Daily page", details: "This space is ready for your plan.",
    work: "Work & focus", workText: "Your planned work and focus blocks will live here.",
    goals: "Goals & priorities", goalsText: "Connect this day to the goals and milestones that matter to you.",
    review: "Progress & reflection", reviewText: "Record what moved forward, what got in the way, and what you learned.",
    coming: "Planning tools are coming soon", noHoliday: "No government holiday listed for this date.",
    regional: "Regional holiday", generalTag: "General holiday", executiveTag: "Executive-order holiday",
    localNotice: "Moon-sighting date", source: "Based on the Ministry of Public Administration gazette, 5 November 2026.",
    switch: "বাংলা", week: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    weeks: "52 weeks", annual: "A year made visible", dateCount: "days", noHolidayData: "Holiday dates not included",
    personalPlan: "Your plan this month", noPlanItems: "No goals or actions scheduled for this month.",
  },
  bn: {
    year: "এক নজরে বছর", yearTitle: "গুরুত্বপূর্ণ কাজের জন্য সময় রাখুন।",
    yearIntro: "বাংলাদেশ সরকারের ২০২৭ সালের ছুটির তালিকাসহ সামনের বছরের একটি পরিষ্কার চিত্র।",
    months: "মাসগুলো", official: "সরকারি ছুটি", general: "সাধারণ ছুটি", executive: "নির্বাহী আদেশ",
    weekend: "সাপ্তাহিক ছুটি", dayOff: "সরকারি ছুটির দিন", notice: "চাঁদ দেখার ওপর নির্ভরশীল তারিখ নিশ্চিতকরণ সাপেক্ষ।",
    backYear: "সব মাস", monthView: "মাসের পাতা", dayView: "দিনের পাতা", previous: "আগের মাস", next: "পরের মাস",
    plan: "মাসটিকে গুছিয়ে নিন", monthIntro: "সামনের দিনগুলো এক নজরে দেখুন। দিনের পাতায় যেতে একটি তারিখ বেছে নিন।",
    day: "দিনের পাতা", details: "আপনার পরিকল্পনার জন্য এই জায়গাটি রাখা হয়েছে।",
    work: "কাজ ও মনোযোগ", workText: "আপনার কাজ ও মনোযোগের সময় এখানে থাকবে।",
    goals: "লক্ষ্য ও অগ্রাধিকার", goalsText: "এই দিনটিকে আপনার গুরুত্বপূর্ণ লক্ষ্য ও মাইলফলকের সঙ্গে যুক্ত করুন।",
    review: "অগ্রগতি ও পর্যালোচনা", reviewText: "কী এগিয়েছে, কী বাধা হয়েছে এবং কী শিখেছেন তা লিখে রাখুন।",
    coming: "পরিকল্পনার সুবিধাগুলো শিগগিরই আসছে", noHoliday: "এই তারিখে সরকারি ছুটি তালিকাভুক্ত নেই।",
    regional: "আঞ্চলিক ছুটি", generalTag: "সাধারণ ছুটি", executiveTag: "নির্বাহী আদেশে ছুটি",
    localNotice: "চাঁদ দেখার ওপর নির্ভরশীল", source: "জনপ্রশাসন মন্ত্রণালয়ের ৫ নভেম্বর ২০২৬ তারিখের প্রজ্ঞাপন অনুযায়ী।",
    switch: "English", week: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"],
    weeks: "৫২ সপ্তাহ", annual: "পুরো বছরটি সামনে", dateCount: "দিন", noHolidayData: "ছুটির তারিখ যোগ করা হয়নি",
    personalPlan: "এই মাসের পরিকল্পনা", noPlanItems: "এই মাসের জন্য কোনো লক্ষ্য বা কাজের তারিখ নেই।",
  },
} as const;

function displayMonth(month: number, locale: Locale, style: "long" | "short" = "long", year = 2027) {
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-BD", { month: style, timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month, 1)));
}

function DisplayDate({ date, locale, options }: { date: string; locale: Locale; options?: Intl.DateTimeFormatOptions }) {
  return <>{formatDate(date, locale, options)}</>;
}

function MonthMini({ month, locale, year }: { month: number; locale: Locale; year: number }) {
  const offset = sundayFirstOffset(month, year);
  const days = daysInMonth(month, year);
  return (
    <div className="daywise-mini" aria-hidden="true">
      {Array.from({ length: offset }, (_, i) => <span className="daywise-mini-blank" key={`blank-${i}`} />)}
      {Array.from({ length: days }, (_, i) => {
        const day = i + 1;
        const date = dateKey(year, month, day);
        const holidays = holidaysOn(date);
        const isWeekend = [5, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay());
        return <span className={`${holidays.length ? "daywise-mini-holiday" : ""} ${isWeekend ? "daywise-mini-weekend" : ""}`} key={day}>{localDigits(day, locale)}</span>;
      })}
    </div>
  );
}

export function Header({ locale, setLocale, active }: { locale: Locale; setLocale: (locale: Locale) => void; active?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="daywise-header">
      <BrandLogo className="daywise-brand" locale={locale} />
      <nav id="daywise-primary-nav" className={`daywise-nav ${menuOpen ? "is-open" : ""}`} aria-label={locale === "bn" ? "প্রধান নেভিগেশন" : "Main navigation"}>
        <Link onClick={() => setMenuOpen(false)} className={active === "months" ? "is-active" : ""} href="/2027">{locale === "bn" ? "মাস" : "Months"}</Link>
        <Link onClick={() => setMenuOpen(false)} className={active === "plan" ? "is-active" : ""} href="/plan">{locale === "bn" ? "\u0986\u09ae\u09be\u09b0 \u09aa\u09b0\u09bf\u0995\u09b2\u09cd\u09aa\u09a8\u09be" : "My plan"}</Link>
        <Link onClick={() => setMenuOpen(false)} className={active === "how" ? "is-active" : ""} href="/how-it-works">{locale === "bn" ? "যেভাবে কাজ করে" : "How it works"}</Link>
        <Link onClick={() => setMenuOpen(false)} className={active === "about" ? "is-active" : ""} href="/about">{locale === "bn" ? "আমাদের কথা" : "About"}</Link>
        <Link onClick={() => setMenuOpen(false)} className={active === "blog" ? "is-active" : ""} href="/blog">{locale === "bn" ? "ব্লগ" : "Journal"}</Link>
        <Link onClick={() => setMenuOpen(false)} className={active === "faq" ? "is-active" : ""} href="/faq">{locale === "bn" ? "প্রশ্নোত্তর" : "FAQs"}</Link>
        <Link onClick={() => setMenuOpen(false)} className={active === "contact" ? "is-active" : ""} href="/contact">{locale === "bn" ? "যোগাযোগ" : "Contact"}</Link>
        <Link onClick={() => setMenuOpen(false)} className={active === "account" ? "is-active" : ""} href="/account">{locale === "bn" ? "অ্যাকাউন্ট" : "Account"}</Link>
      </nav>
      <button className="daywise-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="daywise-primary-nav" onClick={() => setMenuOpen((open) => !open)}>
        <span>{menuOpen ? (locale === "bn" ? "বন্ধ" : "Close") : (locale === "bn" ? "মেনু" : "Menu")}</span>
        <i className={`daywise-menu-icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true"><b /><b /></i>
      </button>
      <button className="daywise-language" type="button" onClick={() => setLocale(locale === "en" ? "bn" : "en")} aria-label={locale === "en" ? "বাংলায় দেখুন" : "View in English"}>{locale === "en" ? "বাংলা" : "English"}<span>↗</span></button>
    </header>
  );
}

export function SkipLink({ locale }: { locale: Locale }) {
  return <a className="daywise-skip-link" href="#main-content">{locale === "bn" ? "মূল বিষয়ে যান" : "Skip to content"}</a>;
}

function HolidayBadge({ category, locale }: { category: "general" | "executive"; locale: Locale }) {
  const c = copy[locale];
  return <span className={`daywise-holiday-type ${category}`}>{category === "general" ? c.generalTag : c.executiveTag}</span>;
}

function HolidayLegend({ locale }: { locale: Locale }) {
  const c = copy[locale];
  return <div className="daywise-legend">
    <span><i className="general" />{c.general}</span><span><i className="executive" />{c.executive}</span><span><i className="weekend" />{c.weekend}</span>
  </div>;
}

function PreviousHero({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const weekdays = isBn ? ["সো", "ম", "বু", "বৃ", "শু", "শ", "রবি"] : ["M", "T", "W", "T", "F", "S", "S"];
  return <section className="hero" id="top">
    <div className="hero-copy">
      <p className="eyebrow"><span className="eyebrow-line" />{isBn ? "ভাবনার জন্য একটু বেশি জায়গা" : "A LITTLE MORE ROOM TO THINK"}</p>
      <h1>{isBn ? <>আপনার পুরো বছর,<br /><em>চোখের সামনে।</em></> : <>Your whole<br />year, <em>in view.</em></>}</h1>
      <p className="hero-description">{isBn ? "দীর্ঘমেয়াদি লক্ষ্যকে বাস্তবসম্মত সাপ্তাহিক কাজে ভাগ করুন। পরিকল্পনাটি চোখের সামনে রাখুন, আর জীবনের পরিবর্তনের সঙ্গে মানিয়ে নিন।" : "Turn long-term goals into realistic weekly actions. Keep your plan in view, and adjust it when life changes."}</p>
      <div className="hero-actions"><a className="button button-dark" href="/plan">{isBn ? "একটি লক্ষ্য ঠিক করুন" : "Set a goal"} <span aria-hidden="true">↘</span></a><span className="hero-note">{isBn ? "বছর থেকে সপ্তাহ—বাস্তব জীবনের জন্য।" : "Plan from year to week, for real life."}</span></div>
      <div className="hero-index"><span>{isBn ? "০১ / ০৩" : "01 / 03"}</span><span className="index-rule" /><span>{isBn ? "আপনার বছর, নতুনভাবে" : "THE YEAR, REFRAMED"}</span></div>
    </div>
    <div className="hero-art">
      <div className="art-backdrop" />
      <div className="wall-note note-one"><span>{isBn ? "০১" : "01"}</span>{isBn ? "জায়গা করে নিন" : "make space"}</div>
      <div className="wall-note note-two">{isBn ? <>আপনার সময়<br /><i>আপনারই থাক</i></> : <>your time<br /><i>belongs to you</i></>}</div>
      <div className="calendar-wrap"><div className="calendar-board" role="group" aria-label={isBn ? "২০২৭ সালের বারো মাসের ক্যালেন্ডার" : "Preview of all twelve months in 2027"}>
        <div className="board-heading"><span>{isBn ? "বছরটিকে নিজের করে নিন" : "MAKE THE YEAR YOURS"}</span><span className="board-edition">{isBn ? "২০২৭ · বাংলাদেশ" : "2027 · BANGLADESH"}</span></div>
        <div className="months-grid">{monthNames.map((month, monthIndex) => {
          const offset = (sundayFirstOffset(monthIndex) + 6) % 7;
          return <Link className="month" href={`/2027/${String(monthIndex + 1).padStart(2, "0")}`} key={month} aria-label={`${displayMonth(monthIndex, locale)} 2027`}>
            <h3>{displayMonth(monthIndex, locale)}</h3>
            <div className="month-days weekday-row">{weekdays.map((weekday, index) => <span key={`${weekday}-${index}`}>{weekday}</span>)}</div>
            <div className="month-days date-grid">
              {Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`} />)}
              {Array.from({ length: daysInMonth(monthIndex) }, (_, index) => {
                const day = index + 1;
                const hasHoliday = holidaysOn(dateKey(2027, monthIndex, day)).length > 0;
                return <span className={hasHoliday ? "marked-day" : ""} key={day}>{localDigits(day, locale)}</span>;
              })}
            </div>
          </Link>;
        })}</div>
        <div className="board-footer"><span>{isBn ? "বড় লক্ষ্য। ছোট ছোট পদক্ষেপ।" : "BIG GOALS. SMALL STEPS."}</span><span>{isBn ? "০১ — ১২" : "01 — 12"}</span></div>
      </div></div>
      <div className="art-caption"><span>{isBn ? "A Big Calendar বর্ষ পরিকল্পনা" : "THE YEAR PLANNER"}</span><span>{isBn ? "২০২৭ সংস্করণ" : "2027 EDITION"}</span></div>
      <span className="art-spark" aria-hidden="true">✳</span>
    </div>
  </section>;
}

function YearView({ locale }: { locale: Locale }) {
  return <>
    <PreviousHero locale={locale} />
    <HomeSections locale={locale} />
  </>;
}

function MonthsView({ locale, year }: { locale: Locale; year: number }) {
  const c = copy[locale];
  const holidays = governmentHolidaysFor(year);
  return <section className="daywise-year-section">
    <div className="daywise-section-heading"><div><p className="daywise-eyebrow"><span>{localDigits(year, locale)}</span>{locale === "bn" ? "বাংলাদেশ সরকারি ক্যালেন্ডার" : "BANGLADESH CALENDAR"}</p><h1 className="daywise-month-index-title">{c.months}<i>.</i></h1></div><p>{holidays.length ? c.official : c.noHolidayData} <strong>{holidays.length ? localDigits(new Set(holidays.map((holiday) => holiday.date)).size, locale) : "?"}</strong></p></div>
    <p className="daywise-description daywise-months-intro">{locale === "bn" ? "একটি মাস বেছে নিন সরকারি ছুটি, সাপ্তাহিক ছুটি এবং প্রতিটি দিনের বিস্তারিত দেখতে।" : "Choose a month to browse its dates. Government holidays are shown when an official calendar has been published."}</p>
    <div className="daywise-month-grid">
      {monthNames.map((month, index) => {
        const count = new Set(holidays.filter((holiday) => Number(holiday.date.slice(5, 7)) === index + 1).map((holiday) => holiday.date)).size;
        return <Link className="daywise-month-card" href={calendarPath(year, index)} key={month}>
          <div className="daywise-month-card-heading"><span className="daywise-month-index">{localDigits(index + 1, locale).padStart(2, "0")}</span><h3>{displayMonth(index, locale)}</h3><span className="daywise-month-arrow">↗</span></div>
          <MonthMini month={index} locale={locale} year={year} />
          <div className="daywise-month-card-footer"><span>{localDigits(daysInMonth(index, year), locale)} {c.dateCount}</span><span>{count ? `${localDigits(count, locale)} ${c.official}` : hasPublishedHolidayCalendar(year) ? c.monthView : (locale === "bn" ? "\u099b\u09c1\u099f\u09bf\u09b0 \u09a4\u09be\u09b2\u09bf\u0995\u09be \u09a8\u09c7\u0987" : "Holiday dates unavailable")}</span></div>
        </Link>;
      })}
    </div>
    <nav className="daywise-year-switch" aria-label={locale === "bn" ? "\u0995\u09cd\u09af\u09be\u09b2\u09c7\u09a8\u09cd\u09a1\u09be\u09b0\u09c7\u09b0 \u09ac\u099b\u09b0" : "Calendar year"}>{calendarYears.map((option) => <Link key={option} href={calendarPath(option)} aria-current={option === year ? "page" : undefined}>{localDigits(option, locale)}</Link>)}</nav>
    <HolidayLegend locale={locale} />
    <p className="daywise-notice">{year === 2026 ? <>{c.notice} {locale === "bn" ? "২০২৬ সালের ৯ নভেম্বর ২০২৫ তারিখে প্রকাশিত জনপ্রশাসন মন্ত্রণালয়ের গেজেট দেখুন" : "See the Ministry of Public Administration gazette published 9 November 2025"} <a href="https://www.dpp.gov.bd/upload_file/gazettes/59216_19984.pdf" target="_blank" rel="noreferrer">{locale === "bn" ? "গেজেট দেখুন" : "Official gazette"}</a>.</> : hasPublishedHolidayCalendar(year) ? <>{c.notice} {c.source}</> : (locale === "bn" ? `এই ${year} সালের ক্যালেন্ডারে তারিখ ও সাপ্তাহিক ছুটি আছে। সরকারি ছুটির তারিখ এখানে অন্তর্ভুক্ত করা হয়নি।` : `The ${year} calendar shows dates and weekends. Official holiday dates are not included for this year.`)}</p>
    <p className="daywise-planning-link"><Link className="daywise-text-link" href="/plan">{locale === "bn" ? "\u09b2\u0995\u09cd\u09b7\u09cd\u09af \u0993 \u0995\u09be\u099c\u09c7\u09b0 \u09aa\u09b0\u09bf\u0995\u09b2\u09cd\u09aa\u09a8\u09be \u09b6\u09c1\u09b0\u09c1 \u0995\u09b0\u09c1\u09a8" : "Start a private goal and work plan"}<span aria-hidden="true">&#8599;</span></Link></p>
  </section>;
}

function HomeSections({ locale }: { locale: Locale }) {
  const isBn = locale === "bn";
  const steps = isBn
    ? [
      ["01", "সময় কোথায় যাচ্ছে বুঝুন", "কাজ, দায়িত্ব, বিশ্রাম—আপনার বাস্তব সময়ের ছবিটা আগে দেখুন।"],
      ["02", "যেটা গুরুত্বপূর্ণ, সেটি বেছে নিন", "বড় লক্ষ্যকে অগ্রাধিকার দিন; সবকিছু একসঙ্গে করার চাপ নেবেন না।"],
      ["03", "পরের পদক্ষেপ ঠিক করুন", "মাস, সপ্তাহ ও দিনের কাজকে একটি বাস্তবসম্মত পরিকল্পনায় যুক্ত করুন।"],
      ["04", "দেখুন, শিখুন, মানিয়ে নিন", "কী এগোল আর কোথায় বাধা এলো তা দেখে পরের পরিকল্পনাটি বদলান।"],
    ]
    : [
      ["01", "Understand your time", "See how work, responsibilities, and rest fit into the time you actually have."],
      ["02", "Choose what matters", "Give important goals a place without expecting to do everything at once."],
      ["03", "Plan the next steps", "Connect monthly direction to practical weekly and daily actions."],
      ["04", "Review and adapt", "Notice what moved forward, learn from friction, and adjust the next plan."],
    ];
  return <>
    <Reveal><section className="daywise-home-intro">
      <div><p className="daywise-eyebrow"><span>A BIG CALENDAR</span>{isBn ? "পরিকল্পনা, বাস্তব জীবনের জন্য" : "PLANNING FOR REAL LIFE"}</p>
        <h2>{isBn ? <>বড় লক্ষ্য।<br /><i>বাস্তবসম্মত পদক্ষেপ।</i></> : <>Big goals.<br /><i>Realistic next steps.</i></>}</h2></div>
      <div className="daywise-home-intro-copy"><p>{isBn ? "A Big Calendar আপনাকে সময়ের ব্যবহার বুঝতে, লক্ষ্যকে কাজে ভাঙতে এবং পরিস্থিতি বদলালে পরিকল্পনা মানিয়ে নিতে সাহায্য করার জন্য তৈরি হচ্ছে।" : "A Big Calendar is being built to help you understand your time, turn goals into actionable steps, and adapt your plan when life changes."}</p>
        <p className="daywise-home-now">{isBn ? "এখন দেখুন: বাংলাদেশের ২০২৬ ও ২০২৭ সালের ক্যালেন্ডার এবং আপনার ব্রাউজারে ব্যক্তিগত লক্ষ্য ও কাজের পরিকল্পনা।" : "Explore Bangladesh’s 2026 and 2027 calendars, then create a private goal and action plan in your browser."}</p>
        <Link className="daywise-text-link" href="/how-it-works">{isBn ? "আমাদের পদ্ধতি জানুন" : "See how A Big Calendar works"}<span>↗</span></Link></div>
    </section></Reveal>
    <Reveal delay={70}><section className="daywise-home-steps">
      <div className="daywise-section-heading"><div><p className="daywise-eyebrow"><span>01—04</span>{isBn ? "একটি নমনীয় পরিকল্পনা-চক্র" : "A FLEXIBLE PLANNING LOOP"}</p><h2>{isBn ? "এক ধাপ করে এগোন." : "One step at a time."}<i></i></h2></div></div>
      <div className="daywise-step-grid">{steps.map(([number, title, body]) => <article className="daywise-step-card" key={number}><span>{number}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
      <p className="daywise-notice">{isBn ? "সব পদ্ধতি সবার জন্য নয়। A Big Calendar-এর লক্ষ্য হলো আপনার পরিস্থিতির সঙ্গে মানানসই একটি পরিকল্পনা তৈরি করা—প্রতিটি মুহূর্ত ভরে ফেলা নয়।" : "No single method fits everyone. The aim is a plan that respects your circumstances—not a schedule that fills every minute."}</p>
    </section></Reveal>
    <Reveal delay={100}><section className="daywise-home-cta" id="months">
      <p className="daywise-eyebrow"><span>2027</span>{isBn ? "বাংলাদেশের ক্যালেন্ডার" : "BANGLADESH CALENDAR"}</p>
      <h2>{isBn ? "সামনের বছরটি এক নজরে দেখুন." : "See the year ahead."}</h2>
      <p>{isBn ? "মাস বেছে সরকারি ছুটি ও দিনের ক্যালেন্ডার দেখুন।" : "Choose a month to explore government holidays and the daily calendar."}</p>
      <Link className="button button-dark" href="/2027">{isBn ? "মাসগুলো দেখুন" : "Explore all months"}<span aria-hidden="true">↗</span></Link>
    </section></Reveal>
  </>;
}

function MonthView({ month, locale, year }: { month: number; locale: Locale; year: number }) {
  const c = copy[locale];
  const { goals } = useCalendarPlan();
  const monthPlanItems = planItemsForMonth(goals, year, month);
  const days = daysInMonth(month, year);
  const blanks = sundayFirstOffset(month, year);
  const monthHolidays = governmentHolidaysFor(year).filter((holiday) => Number(holiday.date.slice(5, 7)) === month + 1);
  const previousMonthYear = month === 0 ? year - 1 : year;
  const previousMonth = month === 0 ? 11 : month - 1;
  const nextMonthYear = month === 11 ? year + 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  return <>
    <section className="daywise-subpage-hero">
      <div><p className="daywise-eyebrow"><span>{localDigits(year, locale)} / {localDigits(month + 1, locale).padStart(2, "0")}</span>{c.monthView}</p><h1>{displayMonth(month, locale, "long", year)}<i>.</i></h1><p className="daywise-description">{c.monthIntro}</p></div>
      <div className="daywise-month-count"><strong>{localDigits(days, locale)}</strong><span>{c.dateCount}</span><span className="daywise-count-rule" />{monthHolidays.length ? <span>{localDigits(new Set(monthHolidays.map((holiday) => holiday.date)).size, locale)} {c.official}</span> : null}</div>
    </section>
    <div className="daywise-month-layout">
      <section className="daywise-month-calendar" aria-label={`${displayMonth(month, locale)} calendar`}>
        <div className="daywise-weekday-row">{c.week.map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
        <div className="daywise-date-grid">
          {Array.from({ length: blanks }, (_, i) => <span className="daywise-date-blank" key={`empty-${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const day = i + 1;
            const date = dateKey(year, month, day);
            const events = holidaysOn(date);
            const planItems = planItemsForDate(goals, date);
            const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
            const kind = events.some((event) => event.category === "general") ? "general" : events.length ? "executive" : "";
            return <Link className={`daywise-date-cell ${kind} ${planItems.length ? "has-plan" : ""} ${weekday === 5 || weekday === 6 ? "weekend" : ""}`} href={calendarPath(year, month, day)} key={day} aria-label={`${formatDate(date, locale)}${events.length ? `, ${events.map((event) => locale === "bn" ? event.nameBn : event.name).join(", ")}` : ""}${planItems.length ? `, ${planItems.length} ${locale === "bn" ? "টি পরিকল্পিত কাজ" : "planned items"}` : ""}`}>
              <span className="daywise-date-number">{localDigits(day, locale)}</span>{events.length ? <span className="daywise-date-mark" aria-hidden="true" /> : null}{planItems.length ? <><span className="daywise-date-item-preview" aria-hidden="true">{planItems.slice(0, 2).map((item) => <span key={item.id}>{item.title}</span>)}</span><span className="daywise-date-task-count" aria-hidden="true">{localDigits(planItems.length, locale)}</span></> : null}
            </Link>;
          })}
        </div>
        <HolidayLegend locale={locale} />
      </section>
      <aside className="daywise-month-aside"><p className="daywise-eyebrow">{c.official}</p>{monthHolidays.length ? <div className="daywise-holiday-list">{monthHolidays.map((holiday, i) => <Link href={calendarPath(year, month, Number(holiday.date.slice(8, 10)))} className="daywise-holiday-row" key={`${holiday.date}-${i}`}><time>{formatDate(holiday.date, locale, { weekday: "short", day: "numeric", month: "short" })}</time><strong>{locale === "bn" ? holiday.nameBn : holiday.name}</strong><HolidayBadge category={holiday.category} locale={locale} /></Link>)}</div> : <p className="daywise-muted">{hasPublishedHolidayCalendar(year) ? c.noHoliday : (locale === "bn" ? "\u098f\u0987 \u09ac\u099b\u09b0\u09c7\u09b0 \u09b8\u09b0\u0995\u09be\u09b0\u09bf \u099b\u09c1\u099f\u09bf\u09b0 \u09a4\u09a5\u09cd\u09af \u098f\u0996\u09be\u09a8\u09c7 \u09a8\u09c7\u0987" : "Government holiday dates are not included for this year.")}</p>}
        {hasPublishedHolidayCalendar(year) ? <p className="daywise-notice">{c.notice}</p> : null}
        <section className="daywise-month-personal-plan" aria-label={c.personalPlan}><p className="daywise-eyebrow">{c.personalPlan}</p>{monthPlanItems.length ? <ul>{monthPlanItems.map((item) => <li key={item.id}><Link href={item.date ? calendarPath(year, month, Number(item.date.slice(8, 10))) : calendarPath(year, month)}><span>{item.kind === "action" ? "•" : "◇"}</span><strong>{item.title}</strong>{item.date ? <time>{formatDate(item.date, locale, { day: "numeric", month: "short" })}</time> : <small>{item.goalTitle}</small>}</Link></li>)}</ul> : <p className="daywise-muted">{c.noPlanItems}</p>}<Link className="daywise-month-plan-link" href="/plan">{locale === "bn" ? "সব লক্ষ্য দেখুন" : "Open My Plan"} ↗</Link></section>
      </aside>
    </div>
    <div className="daywise-month-pager">{isSupportedCalendarYear(previousMonthYear) ? <Link href={calendarPath(previousMonthYear, previousMonth)}>&larr; {c.previous}</Link> : <span aria-disabled="true">&larr; {c.previous}</span>}{isSupportedCalendarYear(nextMonthYear) ? <Link href={calendarPath(nextMonthYear, nextMonth)}>{c.next} &rarr;</Link> : <span aria-disabled="true">{c.next} &rarr;</span>}</div>
  </>;
}

function DayView({ month, day, locale, year }: { month: number; day: number; locale: Locale; year: number }) {
  const c = copy[locale];
  const date = dateKey(year, month, day);
  const events = holidaysOn(date);
  const dateNumber = (month + 1) * 100 + day;
  const previousDate = new Date(Date.UTC(year, month, day - 1));
  const nextDate = new Date(Date.UTC(year, month, day + 1));
  const toPath = (value: Date) => calendarPath(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
  const noHolidayMessage = hasPublishedHolidayCalendar(year)
    ? c.noHoliday
    : locale === "bn"
      ? "\u098f\u0987 ${year} \u09b8\u09be\u09b2\u09c7\u09b0 \u09b8\u09b0\u0995\u09be\u09b0\u09bf \u099b\u09c1\u099f\u09bf\u09b0 \u09a4\u09be\u09b2\u09bf\u0995\u09be \u098f\u0996\u09a8\u0993 \u09aa\u09cd\u09b0\u0995\u09be\u09b6\u09bf\u09a4 \u09b9\u09af\u09bc\u09a8\u09bf."
      : `The ${year} government holiday list has not been published here yet.`;
  return <>
    <section className="daywise-day-hero">
      <p className="daywise-eyebrow"><span>{localDigits(year, locale)} / {localDigits(dateNumber, locale).toString().padStart(4, "0")}</span>{c.dayView}</p>
      <h1><DisplayDate date={date} locale={locale} options={{ weekday: undefined, year: undefined }} /><i>.</i></h1>
      <p className="daywise-day-weekday"><DisplayDate date={date} locale={locale} options={{ day: undefined, month: undefined }} /></p>
      <div className="daywise-day-chips">{events.length ? events.map((holiday, index) => <div className="daywise-day-holiday" key={`${holiday.name}-${index}`}><HolidayBadge category={holiday.category} locale={locale} /><strong>{locale === "bn" ? holiday.nameBn : holiday.name}</strong>{holiday.regional ? <small>{c.regional}</small> : null}{holiday.moonSighting ? <small>{c.localNotice}</small> : null}</div>) : <p>{noHolidayMessage}</p>}</div>
    </section>
    <CalendarDayPlanner date={date} locale={locale} />
    <p className="daywise-planning-link"><Link className="daywise-text-link" href="/plan">{locale === "bn" ? "দীর্ঘমেয়াদি লক্ষ্য ও পরবর্তী কাজের পরিকল্পনা করুন" : "Plan a long-term goal and its next action"}<span aria-hidden="true">↗</span></Link></p>
    <div className="daywise-month-pager">{isSupportedCalendarYear(previousDate.getUTCFullYear()) ? <Link href={toPath(previousDate)}>&larr; {c.previous}</Link> : <span aria-disabled="true">&larr; {c.previous}</span>}<Link href={calendarPath(year, month)}>{c.monthView} &#8599;</Link>{isSupportedCalendarYear(nextDate.getUTCFullYear()) ? <Link href={toPath(nextDate)}>{c.next} &rarr;</Link> : <span aria-disabled="true">{c.next} &rarr;</span>}</div>
  </>;
}

function Frame({ locale, setLocale, active, year = 2027, children }: { locale: Locale; setLocale: (locale: Locale) => void; active?: string; year?: number; children: ReactNode }) {
  return <div className={`daywise-calendar ${locale === "bn" ? "daywise-bangla" : ""}`}>
    <SkipLink locale={locale} />
    <Header locale={locale} setLocale={setLocale} active={active} />
    <main id="main-content">{children}</main>
    <SiteFooter locale={locale} year={year} />
  </div>;
}

export function SiteFooter({ locale, year = 2027 }: { locale: Locale; year?: number }) {
  const c = copy[locale];
  const source = year === 2026
    ? (locale === "bn" ? "জনপ্রশাসন মন্ত্রণালয়ের ৯ নভেম্বর ২০২৫ তারিখের সরকারি ছুটির প্রজ্ঞাপন অনুযায়ী।" : "Based on the Ministry of Public Administration holiday gazette published 9 November 2025.")
    : year === 2027
      ? c.source
      : (locale === "bn" ? "ক্যালেন্ডারের তারিখ দেখানো হয়েছে; সরকারি ছুটির তারিখ এখানে অন্তর্ভুক্ত করা হয়নি।" : "Calendar dates shown; government holidays are not included for this year.");
  return <footer className="daywise-footer"><div className="daywise-footer-brand"><BrandLogo className="abc-footer-logo" locale={locale} /><span>· {localDigits(year, locale)}</span></div><p>{source}</p><span>{locale === "bn" ? "দিন ধরে এগিয়ে চলুন" : "PLAN ONE DAY AT A TIME"}</span></footer>;
}

export default function CalendarApp({ view }: { view: CalendarView }) {
  const locale = useSyncExternalStore<Locale>(subscribeToLocale, getLocaleSnapshot, () => "en");
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const setLocale = (next: Locale) => {
    window.localStorage.setItem(localeStorageKey, next);
    window.dispatchEvent(new Event("daywise-locale-change"));
  };

  if (view.type === "month") return <Frame locale={locale} setLocale={setLocale} year={view.year}><MonthView month={view.month} year={view.year} locale={locale} /></Frame>;
  if (view.type === "day") return <Frame locale={locale} setLocale={setLocale} year={view.year}><DayView month={view.month} day={view.day} year={view.year} locale={locale} /></Frame>;
  if (view.type === "months") return <Frame locale={locale} setLocale={setLocale} year={view.year} active="months"><MonthsView year={view.year} locale={locale} /></Frame>;
  return <Frame locale={locale} setLocale={setLocale} active="year"><YearView locale={locale} /></Frame>;
}
