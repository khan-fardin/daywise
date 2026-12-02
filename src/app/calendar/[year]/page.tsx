import { notFound } from "next/navigation";
import CalendarApp from "@/components/calendar/calendar-app";
import { calendarPath, calendarYears, hasPublishedHolidayCalendar, isSupportedCalendarYear } from "@/domain/calendar";
import { createPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return calendarYears.filter((year) => year !== 2027).map((year) => ({ year: String(year) }));
}

export async function generateMetadata({ params }: PageProps<"/calendar/[year]">) {
  const { year: value } = await params;
  const year = Number(value);
  if (!/^\d{4}$/.test(value) || !isSupportedCalendarYear(year) || year === 2027) {
    return createPageMetadata({ title: "Bangladesh Calendar", description: "Browse the Bangladesh calendar by year and month.", path: `/calendar/${value}` });
  }
  const description = hasPublishedHolidayCalendar(year)
    ? `Browse the Bangladesh ${year} calendar by month, with government holidays, weekends, and a page for every day.`
    : year > 2027
      ? `Browse the ${year} Bangladesh calendar by month and day. Government holiday dates will be added when the official list is published.`
      : `Browse the ${year} Bangladesh calendar by month and day. Government holiday dates are not included in this calendar.`;
  return createPageMetadata({ title: `Bangladesh ${year} Calendar`, description, path: calendarPath(year) });
}

export default async function CalendarYearPage({ params }: PageProps<"/calendar/[year]">) {
  const { year: value } = await params;
  const year = Number(value);
  if (!/^\d{4}$/.test(value) || !isSupportedCalendarYear(year) || year === 2027) notFound();
  return <CalendarApp view={{ type: "months", year }} />;
}
