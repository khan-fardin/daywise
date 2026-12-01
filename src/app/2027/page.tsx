import type { Metadata } from "next";
import CalendarApp from "../../components/calendar/calendar-app";

export const metadata: Metadata = {
  title: "2027 months | Government calendar",
  description: "Browse the Bangladesh 2027 calendar by month, including listed government holidays and daily views.",
};

export default function MonthsPage() {
  return <CalendarApp view={{ type: "months" }} />;
}
