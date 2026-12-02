import { createPageMetadata } from "@/lib/seo";
import MarketingPage from "@/components/site/marketing-page";

export const metadata = createPageMetadata({ title: 'Planning Journal', description: 'Practical notes on setting goals, planning around real capacity, and reviewing progress.', path: "/blog" });

export default function BlogPage() {
  return <MarketingPage page="blog" />;
}
