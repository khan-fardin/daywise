import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import CalendarApp from "../../../components/calendar/calendar-app";
import { governmentHolidays2027, monthNames } from "../../../domain/calendar";

export function generateStaticParams() {
  return Array.from({ length: 12 }, (_, month) => ({ month: String(month + 1).padStart(2, "0") }));
}

export async function generateMetadata({ params }: PageProps<"/2027/[month]">) {
  const { month: value } = await params;
  const month = Number(value) - 1;
  if (!/^\d{2}$/.test(value) || month < 0 || month > 11) {
    return createPageMetadata({ title: "2027 Calendar Month", description: "Browse a month in the Bangladesh 2027 calendar.", path: `/2027/${value}` });
  }

  const holidayCount = new Set(governmentHolidays2027.filter((holiday) => Number(holiday.date.slice(5, 7)) === month + 1).map((holiday) => holiday.date)).size;
  const holidayDescription = holidayCount
    ? `View ${monthNames[month]} 2027 in the Bangladesh government calendar, with ${holidayCount} listed holiday dates and a link for every day.`
    : `View ${monthNames[month]} 2027 in the Bangladesh calendar, with weekends and a link for every day.`;
  return createPageMetadata({
    title: `${monthNames[month]} 2027 Calendar and Holidays`,
    description: holidayDescription,
    path: `/2027/${value}`,
  });
}

export default async function MonthPage({ params }: { params: Promise<{ month: string }> }) {
  const { month: value } = await params;
  const month = Number(value) - 1;
  if (!/^\d{2}$/.test(value) || month < 0 || month > 11) notFound();
  return <CalendarApp view={{ type: "month", month, year: 2027 }} />;
}
