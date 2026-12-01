import { notFound } from "next/navigation";
import CalendarApp from "../../../components/calendar/calendar-app";

export function generateStaticParams() {
  return Array.from({ length: 12 }, (_, month) => ({ month: String(month + 1).padStart(2, "0") }));
}

export default async function MonthPage({ params }: { params: Promise<{ month: string }> }) {
  const { month: value } = await params;
  const month = Number(value) - 1;
  if (!/^\d{2}$/.test(value) || month < 0 || month > 11) notFound();
  return <CalendarApp view={{ type: "month", month }} />;
}
