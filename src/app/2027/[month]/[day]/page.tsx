import { createPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import CalendarApp from "../../../../components/calendar/calendar-app";
import { dateKey, daysInMonth, formatDate, holidaysOn } from "../../../../domain/calendar";

export function generateStaticParams() {
  return Array.from({ length: 12 }, (_, month) =>
    Array.from({ length: daysInMonth(month) }, (_, day) => ({
      month: String(month + 1).padStart(2, "0"),
      day: String(day + 1).padStart(2, "0"),
    })),
  ).flat();
}

export async function generateMetadata({ params }: PageProps<"/2027/[month]/[day]">) {
  const { month: monthValue, day: dayValue } = await params;
  const month = Number(monthValue) - 1;
  const day = Number(dayValue);
  if (!/^\d{2}$/.test(monthValue) || !/^\d{2}$/.test(dayValue) || month < 0 || month > 11 || day < 1 || day > daysInMonth(month)) {
    return createPageMetadata({ title: "2027 Calendar Day", description: "Browse a day in the Bangladesh 2027 calendar.", path: `/2027/${monthValue}/${dayValue}`, noIndex: true });
  }

  const date = dateKey(2027, month, day);
  const holidays = holidaysOn(date);
  const readableDate = formatDate(date, "en");
  const holidayNames = [...new Set(holidays.map((holiday) => holiday.name))];
  const description = holidayNames.length
    ? `${readableDate} in the Bangladesh 2027 calendar. Listed holiday: ${holidayNames.join(", ")}. Open the date page for the holiday category and daily planning sections.`
    : `${readableDate} in the Bangladesh 2027 calendar, with its weekday and daily planning sections.`;

  return createPageMetadata({
    title: `${readableDate} Calendar`,
    description,
    path: `/2027/${monthValue}/${dayValue}`,
    noIndex: holidays.length === 0,
  });
}

export default async function DayPage({ params }: { params: Promise<{ month: string; day: string }> }) {
  const { month: monthValue, day: dayValue } = await params;
  const month = Number(monthValue) - 1;
  const day = Number(dayValue);
  if (!/^\d{2}$/.test(monthValue) || !/^\d{2}$/.test(dayValue) || month < 0 || month > 11 || day < 1 || day > daysInMonth(month)) notFound();
  return <CalendarApp view={{ type: "day", month, day, year: 2027 }} />;
}
