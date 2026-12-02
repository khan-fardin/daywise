import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const siteTitle = "Bangladesh 2027 Calendar | Daywise";
const siteDescription = "Explore the Bangladesh 2027 government calendar by month and day, with holiday listings and practical planning guidance from Daywise.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: siteTitle,
    template: "%s | Daywise",
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "Daywise",
    locale: "en_BD",
    title: siteTitle,
    description: siteDescription,
    ...(siteUrl ? { url: siteUrl } : {}),
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
  ...(siteUrl ? { alternates: { canonical: "/" } } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
