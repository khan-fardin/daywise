"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import {
  dateKey,
  daysInMonth,
  formatDate,
  governmentHolidays2027,
  holidaysOn,
  localDigits,
  monthNames,
  sundayFirstOffset,
} from "../../domain/calendar-2027";

type Locale = "en" | "bn";
type CalendarView = { type: "year" } | { type: "month"; month: number } | { type: "day"; month: number; day: number };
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
    backYear: "2027 overview", monthView: "Month view", dayView: "Day view", previous: "Previous month", next: "Next month",
    plan: "A month to shape", monthIntro: "A steady view of the days ahead. Choose a date to open its daily page.",
    day: "Daily page", details: "This space is ready for your plan.",
    work: "Work & focus", workText: "Your planned work and focus blocks will live here.",
    goals: "Goals & priorities", goalsText: "Connect this day to the goals and milestones that matter to you.",
    review: "Progress & reflection", reviewText: "Record what moved forward, what got in the way, and what you learned.",
    coming: "Planning tools are coming soon", noHoliday: "No government holiday listed for this date.",
    regional: "Regional holiday", generalTag: "General holiday", executiveTag: "Executive-order holiday",
    localNotice: "Moon-sighting date", source: "Based on the Ministry of Public Administration gazette, 5 November 2026.",
    switch: "বাংলা", week: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    weeks: "52 weeks", annual: "A year made visible", dateCount: "days",
  },
  bn: {
    year: "এক নজরে বছর", yearTitle: "গুরুত্বপূর্ণ কাজের জন্য সময় রাখুন।",
    yearIntro: "বাংলাদেশ সরকারের ২০২৭ সালের ছুটির তালিকাসহ সামনের বছরের একটি পরিষ্কার চিত্র।",
    months: "মাসগুলো", official: "সরকারি ছুটি", general: "সাধারণ ছুটি", executive: "নির্বাহী আদেশ",
    weekend: "সাপ্তাহিক ছুটি", dayOff: "সরকারি ছুটির দিন", notice: "চাঁদ দেখার ওপর নির্ভরশীল তারিখ নিশ্চিতকরণ সাপেক্ষ।",
    backYear: "২০২৭ সালের পাতা", monthView: "মাসের পাতা", dayView: "দিনের পাতা", previous: "আগের মাস", next: "পরের মাস",
    plan: "মাসটিকে গুছিয়ে নিন", monthIntro: "সামনের দিনগুলো এক নজরে দেখুন। দিনের পাতায় যেতে একটি তারিখ বেছে নিন।",
    day: "দিনের পাতা", details: "আপনার পরিকল্পনার জন্য এই জায়গাটি রাখা হয়েছে।",
    work: "কাজ ও মনোযোগ", workText: "আপনার কাজ ও মনোযোগের সময় এখানে থাকবে।",
    goals: "লক্ষ্য ও অগ্রাধিকার", goalsText: "এই দিনটিকে আপনার গুরুত্বপূর্ণ লক্ষ্য ও মাইলফলকের সঙ্গে যুক্ত করুন।",
    review: "অগ্রগতি ও পর্যালোচনা", reviewText: "কী এগিয়েছে, কী বাধা হয়েছে এবং কী শিখেছেন তা লিখে রাখুন।",
    coming: "পরিকল্পনার সুবিধাগুলো শিগগিরই আসছে", noHoliday: "এই তারিখে সরকারি ছুটি তালিকাভুক্ত নেই।",
    regional: "আঞ্চলিক ছুটি", generalTag: "সাধারণ ছুটি", executiveTag: "নির্বাহী আদেশে ছুটি",
    localNotice: "চাঁদ দেখার ওপর নির্ভরশীল", source: "জনপ্রশাসন মন্ত্রণালয়ের ৫ নভেম্বর ২০২৬ তারিখের প্রজ্ঞাপন অনুযায়ী।",
    switch: "English", week: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"],
    weeks: "৫২ সপ্তাহ", annual: "পুরো বছরটি সামনে", dateCount: "দিন",
  },
} as const;

function displayMonth(month: number, locale: Locale, style: "long" | "short" = "long") {
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-BD", { month: style, timeZone: "UTC" })
    .format(new Date(Date.UTC(2027, month, 1)));
}

function DisplayDate({ date, locale, options }: { date: string; locale: Locale; options?: Intl.DateTimeFormatOptions }) {
  return <>{formatDate(date, locale, options)}</>;
}

function MonthMini({ month, locale }: { month: number; locale: Locale }) {
  const offset = sundayFirstOffset(month);
  const days = daysInMonth(month);
  return (
    <div className="daywise-mini" aria-hidden="true">
      {Array.from({ length: offset }, (_, i) => <span className="daywise-mini-blank" key={`blank-${i}`} />)}
      {Array.from({ length: days }, (_, i) => {
        const day = i + 1;
        const date = dateKey(2027, month, day);
        const holidays = holidaysOn(date);
        const isWeekend = [5, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay());
        return <span className={`${holidays.length ? "daywise-mini-holiday" : ""} ${isWeekend ? "daywise-mini-weekend" : ""}`} key={day}>{localDigits(day, locale)}</span>;
      })}
    </div>
  );
}

function Header({ locale, setLocale, active }: { locale: Locale; setLocale: (locale: Locale) => void; active?: string }) {
  return (
    <header className="daywise-header">
      <Link href="/" className="daywise-brand" aria-label={locale === "bn" ? "Daywise ক্যালেন্ডার হোম" : "Daywise calendar home"}><span className="daywise-brand-mark">d.</span><span>DAYWISE<small>{locale === "bn" ? "সময়, নিজের মতো" : "TIME, WITH INTENTION"}</small></span></Link>
      <nav className="daywise-nav" aria-label={locale === "bn" ? "প্রধান নেভিগেশন" : "Main navigation"}>
        <Link className={active === "year" ? "is-active" : ""} href="/">2027</Link>
        <span>{locale === "bn" ? "বাংলাদেশ" : "Bangladesh"}</span>
        <Link href="/account">{locale === "bn" ? "অ্যাকাউন্ট" : "Account"}</Link>
      </nav>
      <button className="daywise-language" type="button" onClick={() => setLocale(locale === "en" ? "bn" : "en")} aria-label={locale === "en" ? "বাংলায় দেখুন" : "View in English"}>{locale === "en" ? "বাংলা" : "English"}<span>↗</span></button>
    </header>
  );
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
      <div className="hero-actions"><a className="button button-dark" href="#months">{isBn ? "একটি লক্ষ্য ঠিক করুন" : "Set a goal"} <span aria-hidden="true">↘</span></a><span className="hero-note">{isBn ? "বছর থেকে সপ্তাহ—বাস্তব জীবনের জন্য।" : "Plan from year to week, for real life."}</span></div>
      <div className="hero-index"><span>{isBn ? "০১ / ০৩" : "01 / 03"}</span><span className="index-rule" /><span>{isBn ? "আপনার বছর, নতুনভাবে" : "THE YEAR, REFRAMED"}</span></div>
    </div>
    <div className="hero-art">
      <div className="art-backdrop" />
      <div className="wall-note note-one"><span>{isBn ? "০১" : "01"}</span>{isBn ? "জায়গা করে নিন" : "make space"}</div>
      <div className="wall-note note-two">{isBn ? <>আপনার সময়<br /><i>আপনারই থাক</i></> : <>your time<br /><i>belongs to you</i></>}</div>
      <div className="calendar-wrap"><div className="calendar-board" aria-label={isBn ? "২০২৭ সালের বারো মাসের ক্যালেন্ডার" : "Preview of all twelve months in 2027"}>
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
      <div className="art-caption"><span>{isBn ? "Daywise বর্ষ পরিকল্পনা" : "THE DAYWISE YEAR PLANNER"}</span><span>{isBn ? "২০২৭ সংস্করণ" : "2027 EDITION"}</span></div>
      <span className="art-spark" aria-hidden="true">✳</span>
    </div>
  </section>;
}

function YearView({ locale }: { locale: Locale }) {
  const c = copy[locale];
  return <>
    <PreviousHero locale={locale} />

    <section className="daywise-year-section" id="months">
      <div className="daywise-section-heading"><div><p className="daywise-eyebrow"><span>02</span>2027</p><h2>{c.months}<i>.</i></h2></div><p>{c.official} <strong>{localDigits(governmentHolidays2027.length, locale)}</strong></p></div>
      <div className="daywise-month-grid">
        {monthNames.map((month, index) => {
          const count = governmentHolidays2027.filter((holiday) => Number(holiday.date.slice(5, 7)) === index + 1).length;
          return <Link className="daywise-month-card" href={`/2027/${String(index + 1).padStart(2, "0")}`} key={month}>
            <div className="daywise-month-card-heading"><span className="daywise-month-index">{localDigits(index + 1, locale).padStart(2, "0")}</span><h3>{displayMonth(index, locale)}</h3><span className="daywise-month-arrow">↗</span></div>
            <MonthMini month={index} locale={locale} />
            <div className="daywise-month-card-footer"><span>{localDigits(daysInMonth(index), locale)} {c.dateCount}</span><span>{count ? `${localDigits(count, locale)} ${c.official}` : c.monthView}</span></div>
          </Link>;
        })}
      </div>
      <HolidayLegend locale={locale} />
      <p className="daywise-notice">{c.notice} {c.source}</p>
    </section>
  </>;
}

function MonthView({ month, locale }: { month: number; locale: Locale }) {
  const c = copy[locale];
  const days = daysInMonth(month);
  const blanks = sundayFirstOffset(month);
  const monthHolidays = governmentHolidays2027.filter((holiday) => Number(holiday.date.slice(5, 7)) === month + 1);
  return <>
    <section className="daywise-subpage-hero">
      <div><p className="daywise-eyebrow"><span>2027 / {localDigits(month + 1, locale).padStart(2, "0")}</span>{c.monthView}</p><h1>{displayMonth(month, locale)}<i>.</i></h1><p className="daywise-description">{c.monthIntro}</p></div>
      <div className="daywise-month-count"><strong>{localDigits(days, locale)}</strong><span>{c.dateCount}</span><span className="daywise-count-rule" />{monthHolidays.length ? <span>{localDigits(monthHolidays.length, locale)} {c.official}</span> : null}</div>
    </section>
    <div className="daywise-month-layout">
      <section className="daywise-month-calendar" aria-label={`${displayMonth(month, locale)} calendar`}>
        <div className="daywise-weekday-row">{c.week.map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
        <div className="daywise-date-grid">
          {Array.from({ length: blanks }, (_, i) => <span className="daywise-date-blank" key={`empty-${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const day = i + 1;
            const date = dateKey(2027, month, day);
            const events = holidaysOn(date);
            const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
            const kind = events.some((event) => event.category === "general") ? "general" : events.length ? "executive" : "";
            return <Link className={`daywise-date-cell ${kind} ${weekday === 5 || weekday === 6 ? "weekend" : ""}`} href={`/2027/${String(month + 1).padStart(2, "0")}/${String(day).padStart(2, "0")}`} key={day} aria-label={`${formatDate(date, locale)}${events.length ? `, ${events.map((event) => locale === "bn" ? event.nameBn : event.name).join(", ")}` : ""}`}>
              <span className="daywise-date-number">{localDigits(day, locale)}</span>{events.length ? <span className="daywise-date-mark" aria-hidden="true" /> : null}
            </Link>;
          })}
        </div>
        <HolidayLegend locale={locale} />
      </section>
      <aside className="daywise-month-aside"><p className="daywise-eyebrow">{c.official}</p>{monthHolidays.length ? <div className="daywise-holiday-list">{monthHolidays.map((holiday, i) => <Link href={`/2027/${String(month + 1).padStart(2, "0")}/${holiday.date.slice(8, 10)}`} className="daywise-holiday-row" key={`${holiday.date}-${i}`}><time>{formatDate(holiday.date, locale, { weekday: "short", day: "numeric", month: "short" })}</time><strong>{locale === "bn" ? holiday.nameBn : holiday.name}</strong><HolidayBadge category={holiday.category} locale={locale} /></Link>)}</div> : <p className="daywise-muted">{c.noHoliday}</p>}
        <p className="daywise-notice">{c.notice}</p>
      </aside>
    </div>
    <div className="daywise-month-pager"><Link href={month === 0 ? "/" : `/2027/${String(month).padStart(2, "0")}`}>← {month === 0 ? c.backYear : c.previous}</Link><Link href={month === 11 ? "/" : `/2027/${String(month + 2).padStart(2, "0")}`}>{month === 11 ? c.backYear : c.next} →</Link></div>
  </>;
}

function DayView({ month, day, locale }: { month: number; day: number; locale: Locale }) {
  const c = copy[locale];
  const date = dateKey(2027, month, day);
  const events = holidaysOn(date);
  const dateNumber = (month + 1) * 100 + day;
  const previousDate = new Date(Date.UTC(2027, month, day - 1));
  const nextDate = new Date(Date.UTC(2027, month, day + 1));
  const toPath = (value: Date) => value.getUTCFullYear() === 2027
    ? `/2027/${String(value.getUTCMonth() + 1).padStart(2, "0")}/${String(value.getUTCDate()).padStart(2, "0")}`
    : "/";
  const sections: [string, string, string][] = [["01", c.work, c.workText], ["02", c.goals, c.goalsText], ["03", c.review, c.reviewText]];
  return <>
    <section className="daywise-day-hero">
      <p className="daywise-eyebrow"><span>2027 / {localDigits(dateNumber, locale).toString().padStart(locale === "bn" ? 4 : 4, "0")}</span>{c.dayView}</p>
      <h1><DisplayDate date={date} locale={locale} options={{ weekday: undefined, year: undefined }} /><i>.</i></h1>
      <p className="daywise-day-weekday"><DisplayDate date={date} locale={locale} options={{ day: undefined, month: undefined }} /></p>
      <div className="daywise-day-chips">{events.length ? events.map((holiday, index) => <div className="daywise-day-holiday" key={`${holiday.name}-${index}`}><HolidayBadge category={holiday.category} locale={locale} /><strong>{locale === "bn" ? holiday.nameBn : holiday.name}</strong>{holiday.regional ? <small>{c.regional}</small> : null}{holiday.moonSighting ? <small>{c.localNotice}</small> : null}</div>) : <p>{c.noHoliday}</p>}</div>
    </section>
    <section className="daywise-day-sections">
      {sections.map(([number, title, description]) => <article className="daywise-day-section" key={number}><span className="daywise-section-number">{number}</span><div><h2>{title}</h2><p>{description}</p><span className="daywise-coming">{c.coming}</span></div><span className="daywise-section-plus">＋</span></article>)}
    </section>
    <div className="daywise-month-pager"><Link href={toPath(previousDate)}>← {c.previous}</Link><Link href={`/2027/${String(month + 1).padStart(2, "0")}`}>{c.monthView} ↗</Link><Link href={toPath(nextDate)}>{c.next} →</Link></div>
  </>;
}

function Frame({ locale, setLocale, active, children }: { locale: Locale; setLocale: (locale: Locale) => void; active?: string; children: ReactNode }) {
  const c = copy[locale];
  return <main className={`daywise-calendar ${locale === "bn" ? "daywise-bangla" : ""}`}><Header locale={locale} setLocale={setLocale} active={active} />{children}<footer className="daywise-footer"><Link href="/">DAYWISE <span>·</span> 2027</Link><p>{c.source}</p><span>{locale === "bn" ? "দিন ধরে এগিয়ে চলুন" : "PLAN ONE DAY AT A TIME"}</span></footer></main>;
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

  if (view.type === "month") return <Frame locale={locale} setLocale={setLocale}><MonthView month={view.month} locale={locale} /></Frame>;
  if (view.type === "day") return <Frame locale={locale} setLocale={setLocale}><DayView month={view.month} day={view.day} locale={locale} /></Frame>;
  return <Frame locale={locale} setLocale={setLocale} active="year"><YearView locale={locale} /></Frame>;
}
