import { createPageMetadata } from "@/lib/seo";
import MarketingPage from "@/components/site/marketing-page";

export const metadata = createPageMetadata({ title: 'How Daywise Works', description: 'See how Daywise is designed to connect goals, available time, weekly priorities, and daily actions.', path: "/how-it-works" });

export default function HowItWorksPage() {
  return <MarketingPage page="how" />;
}
