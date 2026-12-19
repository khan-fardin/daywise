"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import { authClient } from "@/lib/auth/client";
import BrandLogo from "@/components/brand/brand-logo";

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
    back: "Back to the calendar", welcome: "Make room for what matters.",
    intro: "Create an account or sign in. Your browser-saved plan will sync to your account automatically, and stay available on this device.",
    signup: "Create account", signin: "Sign in", name: "Your name", email: "Email address",
    password: "Password", create: "Create your account", enter: "Sign in to A Big Calendar",
    nameRequired: "Enter your name.", emailInvalid: "Enter a valid email address.", passwordShort: "Use at least 8 characters for your password.",
    createButton: "Create account", signinButton: "Sign in", pendingCreate: "Creating account…",
    pendingSignin: "Signing in…", switchSignup: "New to A Big Calendar? Create an account",
    switchSignin: "Already have an account? Sign in", accountReady: "Your account is ready.",
    signedIn: "You’re signed in.", account: "Open your account", authError: "Something went wrong. Please try again.",
    language: "বাংলা",
  },
  bn: {
    back: "A Big Calendar-এ ফিরুন", welcome: "গুরুত্বপূর্ণ কাজের জন্য সময় রাখুন।",
    intro: "অ্যাকাউন্ট খুলুন বা সাইন ইন করুন। ব্রাউজারে রাখা পরিকল্পনা স্বয়ংক্রিয়ভাবে অ্যাকাউন্টে সিঙ্ক হবে এবং এই ডিভাইসেও থাকবে।",
    signup: "অ্যাকাউন্ট খুলুন", signin: "সাইন ইন", name: "আপনার নাম", email: "ইমেইল ঠিকানা",
    password: "পাসওয়ার্ড", create: "আপনার অ্যাকাউন্ট খুলুন", enter: "A Big Calendar-এ সাইন ইন করুন",
    nameRequired: "আপনার নাম লিখুন।", emailInvalid: "সঠিক ইমেইল ঠিকানা লিখুন।", passwordShort: "পাসওয়ার্ডে অন্তত ৮টি অক্ষর দিন।",
    createButton: "অ্যাকাউন্ট খুলুন", signinButton: "সাইন ইন", pendingCreate: "অ্যাকাউন্ট তৈরি হচ্ছে…",
    pendingSignin: "সাইন ইন হচ্ছে…", switchSignup: "A Big Calendar-এ নতুন? অ্যাকাউন্ট খুলুন",
    switchSignin: "আগে থেকেই অ্যাকাউন্ট আছে? সাইন ইন করুন", accountReady: "আপনার অ্যাকাউন্ট তৈরি হয়েছে।",
    signedIn: "আপনি সাইন ইন করেছেন।", account: "আপনার অ্যাকাউন্ট দেখুন", authError: "সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    language: "English",
  },
} as const;

export default function AuthForm() {
  const locale = useSyncExternalStore<Locale>(subscribeLocale, getLocale, () => "en");
  const t = words[locale];
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [success, setSuccess] = useState("");

  function toggleLocale() {
    const next = locale === "en" ? "bn" : "en";
    window.localStorage.setItem(localeKey, next);
    window.dispatchEvent(new Event("daywise-locale-change"));
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextMode = event.key === "Home" ? "signup" : event.key === "End" ? "signin" : event.key === "ArrowRight" ? (mode === "signup" ? "signin" : "signup") : (mode === "signin" ? "signup" : "signin");
    setMode(nextMode);
    document.getElementById(`daywise-${nextMode}-tab`)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: typeof fieldErrors = {};
    if (mode === "signup" && !name.trim()) errors.name = t.nameRequired;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = t.emailInvalid;
    if (password.length < 8) errors.password = t.passwordShort;
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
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
        const requestedPath = new URLSearchParams(window.location.search).get("returnTo");
        const returnTo = requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : "/plan";
        window.location.assign(returnTo);
      }
    } catch {
      setError(t.authError);
    } finally {
      setPending(false);
    }
  }

  return <div className={`daywise-auth ${locale === "bn" ? "daywise-bangla" : ""}`}>
    <a className="daywise-skip-link" href="#main-content">{locale === "bn" ? "মূল বিষয়ে যান" : "Skip to content"}</a>
    <header className="daywise-auth-header">
      <BrandLogo className="daywise-auth-brand" locale={locale} />
      <button type="button" onClick={toggleLocale}>{t.language}</button>
    </header>
    <main className="daywise-auth-card" id="main-content">
      <Link className="daywise-auth-back" href="/">← {t.back}</Link>
      <p className="daywise-eyebrow"><span>A BIG CALENDAR</span> · 2027</p>
      <h1>{t.welcome}</h1>
      <p className="daywise-auth-intro">{t.intro}</p>
      <div className="daywise-auth-tabs" role="tablist" aria-label={locale === "bn" ? "অ্যাকাউন্ট" : "Account access"}>
        <button id="daywise-signup-tab" type="button" role="tab" aria-controls="daywise-auth-panel" aria-selected={mode === "signup"} tabIndex={mode === "signup" ? 0 : -1} className={mode === "signup" ? "active" : ""} onKeyDown={handleTabKeyDown} onClick={() => { setMode("signup"); setError(""); setSuccess(""); setFieldErrors({}); }}>{t.signup}</button>
        <button id="daywise-signin-tab" type="button" role="tab" aria-controls="daywise-auth-panel" aria-selected={mode === "signin"} tabIndex={mode === "signin" ? 0 : -1} className={mode === "signin" ? "active" : ""} onKeyDown={handleTabKeyDown} onClick={() => { setMode("signin"); setError(""); setSuccess(""); setFieldErrors({}); }}>{t.signin}</button>
      </div>
      <div id="daywise-auth-panel" role="tabpanel" aria-labelledby={`daywise-${mode}-tab`}>
      <h2>{mode === "signup" ? t.create : t.enter}</h2>
      <form className="daywise-auth-form" onSubmit={submit} noValidate>
        {mode === "signup" && <label>{t.name}<input autoComplete="name" name="name" required maxLength={80} value={name} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "daywise-name-error" : undefined} onChange={(event) => { setName(event.target.value); setFieldErrors((current) => ({ ...current, name: undefined })); }} />{fieldErrors.name && <span className="daywise-auth-field-error" id="daywise-name-error">{fieldErrors.name}</span>}</label>}
        <label>{t.email}<input autoComplete="email" name="email" type="email" required maxLength={254} value={email} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "daywise-email-error" : undefined} onChange={(event) => { setEmail(event.target.value); setFieldErrors((current) => ({ ...current, email: undefined })); }} />{fieldErrors.email && <span className="daywise-auth-field-error" id="daywise-email-error">{fieldErrors.email}</span>}</label>
        <label>{t.password}<input autoComplete={mode === "signup" ? "new-password" : "current-password"} name="password" type="password" required minLength={8} value={password} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "daywise-password-error" : undefined} onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: undefined })); }} />{fieldErrors.password && <span className="daywise-auth-field-error" id="daywise-password-error">{fieldErrors.password}</span>}</label>
        {error && <p className="daywise-auth-error" role="alert">{error}</p>}
        {success && <p className="daywise-auth-success" role="status">{success}</p>}
        <button className="daywise-auth-submit" disabled={pending} type="submit">{pending ? (mode === "signup" ? t.pendingCreate : t.pendingSignin) : (mode === "signup" ? t.createButton : t.signinButton)}<span aria-hidden="true">↗</span></button>
      </form>
      {success && <Link className="daywise-auth-account" href="/account">{t.account} ↗</Link>}
      <button className="daywise-auth-switch" type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); setSuccess(""); setFieldErrors({}); }}>{mode === "signup" ? t.switchSignin : t.switchSignup}</button>
      </div>
    </main>
    <footer className="daywise-auth-footer">A BIG CALENDAR · PLAN ONE DAY AT A TIME</footer>
  </div>;
}
