export type HolidayCategory = "general" | "executive";

export type GovernmentHoliday = {
  date: string;
  name: string;
  nameBn: string;
  category: HolidayCategory;
  moonSighting?: boolean;
  regional?: boolean;
};

// Dates and classifications transcribed from the 2027 Ministry of Public
// Administration gazette. Executive-order Eid dates are leave days around Eid.
export const governmentHolidays2027: GovernmentHoliday[] = [
  { date: "2027-01-24", name: "Shab-e-Barat", nameBn: "শবে বরাত", category: "executive", moonSighting: true },
  { date: "2027-02-21", name: "Shaheed Day & International Mother Language Day", nameBn: "শহিদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস", category: "general" },
  { date: "2027-03-05", name: "Janmashtami", nameBn: "জন্মাষ্টমী", category: "general" },
  { date: "2027-03-07", name: "Shab-e-Qadr", nameBn: "শবে কদর", category: "executive", moonSighting: true },
  { date: "2027-03-08", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2027-03-09", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2027-03-10", name: "Shab-e-Qadr", nameBn: "শবে কদর", category: "general", moonSighting: true },
  { date: "2027-03-11", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2027-03-12", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2027-03-26", name: "Independence & National Day", nameBn: "স্বাধীনতা ও জাতীয় দিবস", category: "general" },
  { date: "2027-04-13", name: "Chaitra Sankranti (Chattogram Hill Tracts only)", nameBn: "চৈত্র সংক্রান্তি (শুধু পার্বত্য চট্টগ্রামে)", category: "general", regional: true },
  { date: "2027-04-14", name: "Pahela Baishakh", nameBn: "নববর্ষ", category: "executive" },
  { date: "2027-05-01", name: "May Day", nameBn: "মে দিবস", category: "general" },
  { date: "2027-05-15", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2027-05-16", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2027-05-17", name: "Eid-ul-Azha", nameBn: "ঈদুল আজহা", category: "general", moonSighting: true },
  { date: "2027-05-18", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2027-05-19", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2027-05-20", name: "Buddha Purnima (Baishakhi Purnima)", nameBn: "বুদ্ধ পূর্ণিমা (বৈশাখী পূর্ণিমা)", category: "general", moonSighting: true },
  { date: "2027-05-20", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2027-06-16", name: "Ashura", nameBn: "আশুরা", category: "executive", moonSighting: true },
  { date: "2027-08-05", name: "July Mass Uprising Day", nameBn: "জুলাই গণ-অভ্যুত্থান দিবস", category: "general" },
  { date: "2027-08-15", name: "Eid-e-Miladunnabi (PBUH)", nameBn: "ঈদে মিলাদুন্নবী (সা.)", category: "general", moonSighting: true },
  { date: "2027-08-25", name: "Janmashtami", nameBn: "জন্মাষ্টমী", category: "general" },
  { date: "2027-10-09", name: "Durga Puja (Navami)", nameBn: "দুর্গাপূজা (নবমী)", category: "executive" },
  { date: "2027-10-10", name: "Durga Puja (Bijoya Dashami)", nameBn: "দুর্গাপূজা (বিজয়া দশমী)", category: "general" },
  { date: "2027-11-07", name: "National Revolution & Solidarity Day", nameBn: "জাতীয় বিপ্লব ও সংহতি দিবস", category: "general" },
  { date: "2027-12-16", name: "Victory Day", nameBn: "বিজয় দিবস", category: "general" },
  { date: "2027-12-25", name: "Christmas Day", nameBn: "যিশুখ্রিষ্টের জন্মদিন (বড়দিন)", category: "general" },
];

// Public holidays for 2026 are transcribed from the Ministry of Public
// Administration gazette published 9 November 2025. Optional religious
// leave is intentionally excluded from this public-holiday calendar.
export const governmentHolidays2026: GovernmentHoliday[] = [
  { date: "2026-02-21", name: "Shaheed Day & International Mother Language Day", nameBn: "শহিদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস", category: "general" },
  { date: "2026-03-20", name: "Jumatul Wida", nameBn: "জুমাতুল বিদা", category: "general" },
  { date: "2026-03-21", name: "Eid-ul-Fitr", nameBn: "ঈদুল ফিতর", category: "general", moonSighting: true },
  { date: "2026-03-26", name: "Independence & National Day", nameBn: "স্বাধীনতা ও জাতীয় দিবস", category: "general" },
  { date: "2026-04-13", name: "Shab-e-Qadr (selected hill districts)", nameBn: "শবে কদর (নির্দিষ্ট পার্বত্য জেলা)", category: "general", moonSighting: true, regional: true },
  { date: "2026-05-01", name: "May Day", nameBn: "মে দিবস", category: "general" },
  { date: "2026-05-01", name: "Buddha Purnima", nameBn: "বুদ্ধ পূর্ণিমা", category: "general", moonSighting: true },
  { date: "2026-05-28", name: "Eid-ul-Azha", nameBn: "ঈদুল আজহা", category: "general", moonSighting: true },
  { date: "2026-08-05", name: "July Mass Uprising Day", nameBn: "জুলাই গণঅভ্যুত্থান দিবস", category: "general" },
  { date: "2026-08-26", name: "Eid-e-Miladunnabi (PBUH)", nameBn: "ঈদে মিলাদুন্নবী (সা.)", category: "general", moonSighting: true },
  { date: "2026-09-04", name: "Janmashtami", nameBn: "জন্মাষ্টমী", category: "general" },
  { date: "2026-10-21", name: "Durga Puja (Bijoya Dashami)", nameBn: "দুর্গাপূজা (বিজয়া দশমী)", category: "general" },
  { date: "2026-12-16", name: "Victory Day", nameBn: "বিজয় দিবস", category: "general" },
  { date: "2026-12-25", name: "Christmas Day", nameBn: "বড়দিন", category: "general" },
  { date: "2026-02-04", name: "Shab-e-Barat", nameBn: "শবে বরাত", category: "executive", moonSighting: true },
  { date: "2026-03-17", name: "Shab-e-Qadr", nameBn: "শবে কদর", category: "executive", moonSighting: true },
  { date: "2026-03-19", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2026-03-20", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2026-03-22", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2026-03-23", name: "Eid-ul-Fitr holiday", nameBn: "ঈদুল ফিতরের ছুটি", category: "executive", moonSighting: true },
  { date: "2026-04-14", name: "Pahela Baishakh", nameBn: "পহেলা বৈশাখ", category: "executive" },
  { date: "2026-05-26", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2026-05-27", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2026-05-29", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2026-05-30", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2026-05-31", name: "Eid-ul-Azha holiday", nameBn: "ঈদুল আজহার ছুটি", category: "executive", moonSighting: true },
  { date: "2026-06-26", name: "Ashura", nameBn: "আশুরা", category: "executive", moonSighting: true },
  { date: "2026-10-20", name: "Durga Puja (Navami)", nameBn: "দুর্গাপূজা (নবমী)", category: "executive" },
];

export const calendarYears = [2025, 2026, 2027, 2028, 2029, 2030, 2031] as const;
export function isSupportedCalendarYear(year: number) {
  return calendarYears.includes(year as (typeof calendarYears)[number]);
}
const holidaysByYear: Record<number, GovernmentHoliday[]> = {
  2026: governmentHolidays2026,
  2027: governmentHolidays2027,
};

export function governmentHolidaysFor(year: number) {
  return holidaysByYear[year] ?? [];
}

export function hasPublishedHolidayCalendar(year: number) {
  return year === 2026 || year === 2027;
}

export function calendarPath(year: number, month?: number, day?: number) {
  const base = year === 2027 ? "/2027" : `/calendar/${year}`;
  if (month === undefined) return base;
  const monthPath = `${base}/${String(month + 1).padStart(2, "0")}`;
  return day === undefined ? monthPath : `${monthPath}/${String(day).padStart(2, "0")}`;
}

export const monthNames = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2027, month, 1))),
);

export function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function daysInMonth(month: number, year = 2027) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

export function sundayFirstOffset(month: number, year = 2027) {
  return new Date(Date.UTC(year, month, 1)).getUTCDay();
}

export function holidaysOn(date: string) {
  const year = Number(date.slice(0, 4));
  return governmentHolidaysFor(year).filter((holiday) => holiday.date === date);
}

export function formatDate(date: string, locale: "en" | "bn", options: Intl.DateTimeFormatOptions = {}) {
  const value = new Date(`${date}T12:00:00Z`);
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-BD", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC", ...options,
  }).format(value);
}

export function localDigits(value: number, locale: "en" | "bn") {
  return new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD").format(value);
}
