import { notFound } from "next/navigation";
import { BlogArticlePage } from "@/components/site/marketing-page";
import { createPageMetadata } from "@/lib/seo";

const articles = {
  "turn-a-big-goal-into-a-manageable-week": {
    title: "Turn a Big Goal into a Manageable Week",
    description: "Connect a long-term goal to one useful monthly milestone and a realistic set of actions for the coming week.",
  },
  "plan-around-your-real-capacity": {
    title: "Plan around Your Real Capacity",
    description: "Make room for fixed commitments, transitions, breaks, rest, and unexpected changes when planning your week.",
  },
  "review-your-week-without-judging-it": {
    title: "Review Your Week without Judging It",
    description: "Use a short weekly review to notice progress, identify friction, and choose one adjustment for the next week.",
  },
  "eisenhower-matrix": {
    title: "Eisenhower Matrix: Choose Your Next Task",
    description: "Learn to sort tasks by urgency and importance, then make space for actions that support longer-term goals.",
  },
};

const blogSlugs = Object.keys(articles);

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const article = articles[slug as keyof typeof articles];
  if (!article) {
    return createPageMetadata({ title: "Planning Journal Article", description: "Practical notes about goals, time, and realistic planning.", path: `/blog/${slug}` });
  }
  return createPageMetadata({ ...article, path: `/blog/${slug}` });
}

export function generateStaticParams() {
  return blogSlugs.map((slug) => ({ slug }));
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  if (!blogSlugs.includes(slug)) notFound();
  return <BlogArticlePage slug={slug} />;
}
