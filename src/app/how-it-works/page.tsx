import type { Metadata } from "next";
import MarketingPage from "@/components/site/marketing-page";

export const metadata: Metadata = {
  title: "How it works | From goals to next steps",
  description: "See how Daywise is designed to help turn goals into practical, adaptable plans.",
};

export default function HowItWorksPage() {
  return <MarketingPage page="how" />;
}
