import type { Metadata } from "next";
import MarketingPage from "@/components/site/marketing-page";

export const metadata: Metadata = {
  title: "Contact | Helpful links and support",
  description: "Find the right place to start with the Daywise calendar, planning approach, and common questions.",
};

export default function ContactPage() {
  return <MarketingPage page="contact" />;
}
