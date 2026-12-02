import { createPageMetadata } from "@/lib/seo";
import MarketingPage from "@/components/site/marketing-page";

export const metadata = createPageMetadata({ title: 'Daywise FAQs', description: 'Answers about the Bangladesh 2027 calendar, Daywise, language options, and features in development.', path: "/faq" });

export default function FaqPage() {
  return <MarketingPage page="faq" />;
}
