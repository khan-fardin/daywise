import CalendarApp from "../components/calendar/calendar-app";

export default function HomePage() {
  return <CalendarApp view={{ type: "year", year: 2027 }} />;
}
