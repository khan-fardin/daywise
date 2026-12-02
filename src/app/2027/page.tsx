import { createPageMetadata } from "@/lib/seo";
import CalendarApp from "../../components/calendar/calendar-app";

export const metadata = createPageMetadata({ title: 'Bangladesh 2027 Calendar', description: 'Explore the Bangladesh government calendar for 2027 by month, with public holidays, weekends, and links to each day.', path: "/2027" });

export default function MonthsPage() {
  return <CalendarApp view={{ type: "months", year: 2027 }} />;
}
