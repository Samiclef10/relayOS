"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${(process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, "")}/auth/callback` },
    });
    setMessage(error ? error.message : "Check your inbox for your secure sign in link.");
    setLoading(false);
  }

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="w-full max-w-md rounded-2xl border border-relay-line bg-relay-panel p-8">
        <Link href="/" className="text-sm text-relay-mint">← Back to RelayOS</Link>
        <div className="mt-8 text-2xl font-semibold">Welcome to RelayOS</div>
        <p className="mt-2 text-sm leading-6 text-relay-muted">Enter your work email and we will send you a secure sign in link.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-sm text-slate-300" htmlFor="email">Work email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" />
          <button disabled={loading} className="w-full rounded-xl bg-relay-mint px-4 py-3 text-sm font-semibold text-relay-ink disabled:opacity-60">{loading ? "Sending link..." : "Send secure sign in link"}</button>
        </form>
        {message && <p role="status" className="mt-5 rounded-xl bg-[#0c1421] p-3 text-sm text-relay-mint">{message}</p>}
        <p className="mt-8 text-xs leading-5 text-relay-muted">By continuing, you agree to use RelayOS in accordance with the workspace terms and privacy policy.</p>
      </div>
    </main>
  );
}
