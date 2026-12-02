import { notFound } from "next/navigation";
import CalendarApp from "@/components/calendar/calendar-app";
import { calendarPath, daysInMonth, dateKey, formatDate, holidaysOn, isSupportedCalendarYear } from "@/domain/calendar";
import { createPageMetadata } from "@/lib/seo";

export const instant = false;

function isValidDateRoute(yearValue: string, monthValue: string, dayValue: string) {
  const year = Number(yearValue);
  const month = Number(monthValue) - 1;
  const day = Number(dayValue);
  return /^\d{4}$/.test(yearValue) && /^\d{2}$/.test(monthValue) && /^\d{2}$/.test(dayValue) &&
    isSupportedCalendarYear(year) && year !== 2027 && month >= 0 && month < 12 && day >= 1 && day <= daysInMonth(month, year);
}

export async function generateMetadata({ params }: PageProps<"/calendar/[year]/[month]/[day]">) {
  const { year: yearValue, month: monthValue, day: dayValue } = await params;
  if (!isValidDateRoute(yearValue, monthValue, dayValue)) {
    return createPageMetadata({ title: "Calendar Day", description: "Browse a day in the Bangladesh calendar.", path: `/calendar/${yearValue}/${monthValue}/${dayValue}`, noIndex: true });
  }
  const year = Number(yearValue);
  const month = Number(monthValue) - 1;
  const day = Number(dayValue);
  const holidays = holidaysOn(dateKey(year, month, day));
  const readableDate = formatDate(dateKey(year, month, day), "en");
  const holidayNames = [...new Set(holidays.map((holiday) => holiday.name))];
  return createPageMetadata({
    title: `${readableDate} Calendar`,
    description: holidayNames.length
      ? `${readableDate} in the Bangladesh ${year} calendar. Listed government holiday: ${holidayNames.join(", ")}.`
      : `${readableDate} in the Bangladesh ${year} calendar, with its weekday and daily planning page.`,
    path: calendarPath(year, month, day),
    noIndex: holidays.length === 0,
  });
}

export default async function CalendarDayPage({ params }: PageProps<"/calendar/[year]/[month]/[day]">) {
  const { year: yearValue, month: monthValue, day: dayValue } = await params;
  if (!isValidDateRoute(yearValue, monthValue, dayValue)) notFound();
  return <CalendarApp view={{ type: "day", year: Number(yearValue), month: Number(monthValue) - 1, day: Number(dayValue) }} />;
}
