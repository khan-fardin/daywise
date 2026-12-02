import LocalPlan from "@/components/planning/local-plan";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Your Private Goal and Work Plan",
  description: "Create long-term goals and practical next actions. Your plan stays in this browser and does not require an account.",
  path: "/plan",
  noIndex: true,
});

export default function PlanPage() {
  return <LocalPlan />;
}
