import { notFound } from "next/navigation";
import CalendarApp from "@/components/calendar/calendar-app";
import { calendarPath, calendarYears, governmentHolidaysFor, isSupportedCalendarYear, monthNames } from "@/domain/calendar";
import { createPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return calendarYears.filter((year) => year !== 2027).flatMap((year) =>
    Array.from({ length: 12 }, (_, month) => ({ year: String(year), month: String(month + 1).padStart(2, "0") })),
  );
}

export async function generateMetadata({ params }: PageProps<"/calendar/[year]/[month]">) {
  const { year: yearValue, month: monthValue } = await params;
  const year = Number(yearValue);
  const month = Number(monthValue) - 1;
  if (!/^\d{4}$/.test(yearValue) || !/^\d{2}$/.test(monthValue) || !isSupportedCalendarYear(year) || year === 2027 || month < 0 || month > 11) {
    return createPageMetadata({ title: "Calendar Month", description: "Browse a month in the Bangladesh calendar.", path: `/calendar/${yearValue}/${monthValue}` });
  }
  const holidayCount = new Set(governmentHolidaysFor(year).filter((holiday) => Number(holiday.date.slice(5, 7)) === month + 1).map((holiday) => holiday.date)).size;
  const description = holidayCount
    ? `View ${monthNames[month]} ${year} in the Bangladesh calendar, with ${holidayCount} government holiday dates and a link for every day.`
    : `View ${monthNames[month]} ${year} in the Bangladesh calendar, with weekends and a page for every day.`;
  return createPageMetadata({ title: `${monthNames[month]} ${year} Calendar`, description, path: calendarPath(year, month) });
}

export default async function CalendarMonthPage({ params }: PageProps<"/calendar/[year]/[month]">) {
  const { year: yearValue, month: monthValue } = await params;
  const year = Number(yearValue);
  const month = Number(monthValue) - 1;
  if (!/^\d{4}$/.test(yearValue) || !/^\d{2}$/.test(monthValue) || !isSupportedCalendarYear(year) || year === 2027 || month < 0 || month > 11) notFound();
  return <CalendarApp view={{ type: "month", month, year }} />;
}
