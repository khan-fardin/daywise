import type { Metadata } from "next";
import MarketingPage from "@/components/site/marketing-page";

export const metadata: Metadata = {
  title: "About | Plan for real life",
  description: "Learn about Daywise’s approach to time awareness, realistic goals, and adaptable plans.",
};

export default function AboutPage() {
  return <MarketingPage page="about" />;
}
