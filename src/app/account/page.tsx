import Link from "next/link";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/auth/sign-out-button";
import { auth } from "@/lib/auth/server";

export const instant = false;

export default async function AccountPage() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/auth");

  return <main className="daywise-account">
    <header className="daywise-auth-header"><Link href="/" className="daywise-auth-brand"><span className="daywise-brand-mark">d.</span> DAYWISE</Link><SignOutButton label="Sign out" /></header>
    <section className="daywise-account-card">
      <p className="daywise-eyebrow"><span>DAYWISE</span> · ACCOUNT</p>
      <h1>Your account</h1>
      <p>You’re signed in as</p>
      <strong>{session.user.name || session.user.email}</strong>
      <span className="daywise-account-email">{session.user.email}</span>
      <Link className="daywise-auth-submit" href="/2027">Explore the 2027 calendar <span aria-hidden="true">↗</span></Link>
    </section>
  </main>;
}
