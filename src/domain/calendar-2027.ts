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

export const monthNames = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2027, month, 1))),
);

export function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function daysInMonth(month: number) {
  return new Date(Date.UTC(2027, month + 1, 0)).getUTCDate();
}

export function sundayFirstOffset(month: number) {
  return new Date(Date.UTC(2027, month, 1)).getUTCDay();
}

export function holidaysOn(date: string) {
  return governmentHolidays2027.filter((holiday) => holiday.date === date);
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
