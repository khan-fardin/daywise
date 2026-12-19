import { createPageMetadata } from "@/lib/seo";
import MarketingPage from "@/components/site/marketing-page";

export const metadata = createPageMetadata({ title: 'Contact A Big Calendar', description: 'Find useful links for the Bangladesh 2027 calendar, A Big Calendar planning approach, and common questions.', path: "/contact" });

export default function ContactPage() {
  return <MarketingPage page="contact" />;
}
