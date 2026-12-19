import type { Metadata } from "next";

function resolveSiteUrl() {
  const configured =
    process.env.SITE_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!configured) return undefined;

  try {
    return new URL(configured.includes("://") ? configured : `https://${configured}`);
  } catch {
    return undefined;
  }
}

export const siteUrl = resolveSiteUrl();

export function createPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const shareTitle = `${title} | A Big Calendar`;
  return {
    title: { absolute: shareTitle },
    description,
    openGraph: {
      type: "website",
      siteName: "A Big Calendar",
      locale: "en_BD",
      title: shareTitle,
      description,
      ...(siteUrl ? { url: new URL(path, siteUrl) } : {}),
    },
    twitter: {
      card: "summary",
      title: shareTitle,
      description,
    },
    ...(siteUrl ? { alternates: { canonical: path } } : {}),
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
