import { notFound } from "next/navigation";
import CalendarApp from "../../../../components/calendar/calendar-app";
import { daysInMonth } from "../../../../domain/calendar-2027";

export function generateStaticParams() {
  return Array.from({ length: 12 }, (_, month) =>
    Array.from({ length: daysInMonth(month) }, (_, day) => ({
      month: String(month + 1).padStart(2, "0"),
      day: String(day + 1).padStart(2, "0"),
    })),
  ).flat();
}

export default async function DayPage({ params }: { params: Promise<{ month: string; day: string }> }) {
  const { month: monthValue, day: dayValue } = await params;
  const month = Number(monthValue) - 1;
  const day = Number(dayValue);
  if (!/^\d{2}$/.test(monthValue) || !/^\d{2}$/.test(dayValue) || month < 0 || month > 11 || day < 1 || day > daysInMonth(month)) notFound();
  return <CalendarApp view={{ type: "day", month, day }} />;
}
