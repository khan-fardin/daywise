import Link from "next/link";

type BrandLogoProps = {
  className?: string;
  locale?: "en" | "bn";
};

export default function BrandLogo({ className, locale = "en" }: BrandLogoProps) {
  return (
    <Link className={className} href="/" aria-label={locale === "bn" ? "A Big Calendar হোম" : "A Big Calendar home"}>
      <svg className="abc-brand-symbol" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect x="3" y="3" width="58" height="58" rx="15" fill="#425c4d" />
        <rect x="13" y="15" width="38" height="36" rx="5" fill="#fffdf8" />
        <path d="M13 25h38" fill="none" stroke="#e5684f" strokeWidth="8" />
        <path d="M23 11v9M41 11v9" fill="none" stroke="#fffdf8" strokeLinecap="round" strokeWidth="4" />
        <circle cx="23" cy="34" r="2.5" fill="#425c4d" />
        <circle cx="32" cy="34" r="2.5" fill="#425c4d" />
        <circle cx="41" cy="34" r="2.5" fill="#e5684f" />
        <circle cx="23" cy="43" r="2.5" fill="#425c4d" />
        <circle cx="32" cy="43" r="2.5" fill="#425c4d" />
        <circle cx="41" cy="43" r="2.5" fill="#425c4d" />
      </svg>
      <span className="abc-brand-wordmark">A BIG CALENDAR</span>
    </Link>
  );
}
