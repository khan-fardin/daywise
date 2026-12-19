import LocalPlan from "@/components/planning/local-plan";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Plan Goals, Milestones, and Daily Actions",
  description: "Break a big goal into monthly or weekly milestones and dated daily actions. Save locally and sync your plan to your account.",
  path: "/plan",
  noIndex: true,
});

export default function PlanPage() {
  return <LocalPlan />;
}
