import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticlePage } from "@/components/site/marketing-page";

const blogSlugs = [
  "turn-a-big-goal-into-a-manageable-week",
  "plan-around-your-real-capacity",
  "review-your-week-without-judging-it",
];

export const metadata: Metadata = {
  title: "Daywise Journal | Planning notes",
  description: "Practical reflections on planning, goals, and time management.",
};

export function generateStaticParams() {
  return blogSlugs.map((slug) => ({ slug }));
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  if (!blogSlugs.includes(slug)) notFound();
  return <BlogArticlePage slug={slug} />;
}
