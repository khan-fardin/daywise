"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

type Locale = "en" | "bn";
const localeKey = "daywise-calendar-locale";

function subscribeLocale(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("daywise-locale-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("daywise-locale-change", callback);
  };
}

function getLocale(): Locale {
  return window.localStorage.getItem(localeKey) === "bn" ? "bn" : "en";
}

const words = {
  en: {
    back: "Back to calendar", welcome: "A little room to think.",
    intro: "Create your Daywise account to keep your plans together.",
    signup: "Create account", signin: "Sign in", name: "Your name", email: "Email address",
    password: "Password", create: "Create your account", enter: "Sign in to Daywise",
    createButton: "Create account", signinButton: "Sign in", pendingCreate: "Creating account…",
    pendingSignin: "Signing in…", switchSignup: "New to Daywise? Create an account",
    switchSignin: "Already have an account? Sign in", accountReady: "Your account is ready.",
    signedIn: "You’re signed in.", account: "Open your account", authError: "Something went wrong. Please try again.",
    language: "বাংলা",
  },
  bn: {
    back: "ক্যালেন্ডারে ফিরুন", welcome: "ভাবনার জন্য একটু জায়গা রাখুন।",
    intro: "আপনার পরিকল্পনাগুলো একসঙ্গে রাখতে Daywise অ্যাকাউন্ট খুলুন।",
    signup: "অ্যাকাউন্ট খুলুন", signin: "সাইন ইন", name: "আপনার নাম", email: "ইমেইল ঠিকানা",
    password: "পাসওয়ার্ড", create: "আপনার অ্যাকাউন্ট খুলুন", enter: "Daywise-এ সাইন ইন করুন",
    createButton: "অ্যাকাউন্ট খুলুন", signinButton: "সাইন ইন", pendingCreate: "অ্যাকাউন্ট তৈরি হচ্ছে…",
    pendingSignin: "সাইন ইন হচ্ছে…", switchSignup: "Daywise-এ নতুন? অ্যাকাউন্ট খুলুন",
    switchSignin: "আগে থেকেই অ্যাকাউন্ট আছে? সাইন ইন করুন", accountReady: "আপনার অ্যাকাউন্ট তৈরি হয়েছে।",
    signedIn: "আপনি সাইন ইন করেছেন।", account: "আপনার অ্যাকাউন্ট দেখুন", authError: "সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    language: "English",
  },
} as const;

export default function AuthForm() {
  const locale = useSyncExternalStore<Locale>(subscribeLocale, getLocale, () => "en");
  const t = words[locale];
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function toggleLocale() {
    const next = locale === "en" ? "bn" : "en";
    window.localStorage.setItem(localeKey, next);
    window.dispatchEvent(new Event("daywise-locale-change"));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setSuccess("");
    try {
      const result = mode === "signup"
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || t.authError);
      } else {
        setSuccess(mode === "signup" ? t.accountReady : t.signedIn);
        setPassword("");
      }
    } catch {
      setError(t.authError);
    } finally {
      setPending(false);
    }
  }

  return <main className={`daywise-auth ${locale === "bn" ? "daywise-bangla" : ""}`}>
    <header className="daywise-auth-header">
      <Link href="/" className="daywise-auth-brand"><span className="daywise-brand-mark">d.</span> DAYWISE</Link>
      <button type="button" onClick={toggleLocale}>{t.language}</button>
    </header>
    <section className="daywise-auth-card">
      <Link className="daywise-auth-back" href="/">← {t.back}</Link>
      <p className="daywise-eyebrow"><span>DAYWISE</span> · 2027</p>
      <h1>{t.welcome}</h1>
      <p className="daywise-auth-intro">{t.intro}</p>
      <div className="daywise-auth-tabs" role="tablist" aria-label={locale === "bn" ? "অ্যাকাউন্ট" : "Account access"}>
        <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setError(""); setSuccess(""); }}>{t.signup}</button>
        <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setError(""); setSuccess(""); }}>{t.signin}</button>
      </div>
      <h2>{mode === "signup" ? t.create : t.enter}</h2>
      <form className="daywise-auth-form" onSubmit={submit}>
        {mode === "signup" && <label>{t.name}<input autoComplete="name" name="name" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></label>}
        <label>{t.email}<input autoComplete="email" name="email" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>{t.password}<input autoComplete={mode === "signup" ? "new-password" : "current-password"} name="password" type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="daywise-auth-error" role="alert">{error}</p>}
        {success && <p className="daywise-auth-success" role="status">{success}</p>}
        <button className="daywise-auth-submit" disabled={pending} type="submit">{pending ? (mode === "signup" ? t.pendingCreate : t.pendingSignin) : (mode === "signup" ? t.createButton : t.signinButton)}<span aria-hidden="true">↗</span></button>
      </form>
      {success && <Link className="daywise-auth-account" href="/account">{t.account} ↗</Link>}
      <button className="daywise-auth-switch" type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); setSuccess(""); }}>{mode === "signup" ? t.switchSignin : t.switchSignup}</button>
    </section>
    <footer className="daywise-auth-footer">DAYWISE · PLAN ONE DAY AT A TIME</footer>
  </main>;
}
