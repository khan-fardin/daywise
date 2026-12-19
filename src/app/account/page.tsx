import Link from "next/link";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/auth/sign-out-button";
import BrandLogo from "@/components/brand/brand-logo";
import { auth } from "@/lib/auth/server";
import { createPageMetadata } from "@/lib/seo";

export const instant = false;

export const metadata = createPageMetadata({
  title: "Your account",
  description: "Manage your A Big Calendar account and open your synced personal plan.",
  path: "/account",
  noIndex: true,
});

export default async function AccountPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth");

  return <div className="daywise-account">
    <a className="daywise-skip-link" href="#main-content">Skip to content</a>
    <header className="daywise-auth-header"><BrandLogo className="daywise-auth-brand" /><SignOutButton label="Sign out" /></header>
    <main className="daywise-account-card" id="main-content">
      <p className="daywise-eyebrow"><span>A BIG CALENDAR</span> · ACCOUNT</p>
      <h1>Your account</h1>
      <p>You’re signed in as</p>
      <strong>{session.user.name || session.user.email}</strong>
      <span className="daywise-account-email">{session.user.email}</span>
      <Link className="daywise-auth-submit" href="/plan">Open your plan <span aria-hidden="true">↗</span></Link>
    </main>
  </div>;
}
