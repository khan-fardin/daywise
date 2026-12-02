import { createPageMetadata } from "@/lib/seo";
import MarketingPage from "@/components/site/marketing-page";

export const metadata = createPageMetadata({ title: 'About Daywise', description: 'Learn how Daywise connects long-term goals with realistic plans that adapt to everyday life.', path: "/about" });

export default function AboutPage() {
  return <MarketingPage page="about" />;
}
