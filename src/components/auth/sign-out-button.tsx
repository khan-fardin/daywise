"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function SignOutButton({ label }: { label: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    try {
      await authClient.signOut();
      router.push("/auth");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return <button className="daywise-account-signout" type="button" disabled={pending} onClick={signOut}>{pending ? "…" : label}</button>;
}
