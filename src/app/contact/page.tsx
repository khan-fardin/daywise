import { createPageMetadata } from "@/lib/seo";
import MarketingPage from "@/components/site/marketing-page";

export const metadata = createPageMetadata({ title: 'Contact Daywise', description: 'Find useful links for the Bangladesh 2027 calendar, Daywise planning approach, and common questions.', path: "/contact" });

export default function ContactPage() {
  return <MarketingPage page="contact" />;
}
