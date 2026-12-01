import type { Metadata } from "next";
import MarketingPage from "@/components/site/marketing-page";

export const metadata: Metadata = {
  title: "The journal | Practical planning notes",
  description: "Practical notes on goals, time, and making plans that can adapt to real life.",
};

export default function BlogPage() {
  return <MarketingPage page="blog" />;
}
