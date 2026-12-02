import type { MetadataRoute } from "next";
import { calendarPath, calendarYears, governmentHolidaysFor } from "@/domain/calendar";
import { siteUrl } from "@/lib/seo";

const articleSlugs = [
  "turn-a-big-goal-into-a-manageable-week",
  "plan-around-your-real-capacity",
  "review-your-week-without-judging-it",
  "eisenhower-matrix",
];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];

  const holidayDatePaths = calendarYears.flatMap((year) =>
    governmentHolidaysFor(year).map(({ date }) =>
      calendarPath(year, Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))),
    ),
  );
  const publicPaths = [
    "/",
    "/2027",
    ...Array.from({ length: 12 }, (_, index) => `/2027/${String(index + 1).padStart(2, "0")}`),
    ...calendarYears.filter((year) => year !== 2027).flatMap((year) => [
      calendarPath(year),
      ...Array.from({ length: 12 }, (_, month) => calendarPath(year, month)),
    ]),
    "/about",
    "/how-it-works",
    "/contact",
    "/faq",
    "/blog",
    ...articleSlugs.map((slug) => `/blog/${slug}`),
    ...new Set(holidayDatePaths),
  ];

  return publicPaths.map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
