import type { Metadata } from "next";
import MarketingPage from "@/components/site/marketing-page";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about Daywise, the Bangladesh 2027 calendar, language options, and planned features.",
};

export default function FaqPage() {
  return <MarketingPage page="faq" />;
}
