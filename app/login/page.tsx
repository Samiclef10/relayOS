"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${(process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, "")}/auth/callback` },
    });
    if (authError) {
      setError(authError.message);
    } else {
      setSent(true);
      setMessage(`A secure sign in link has been sent to ${email.trim()}.`);
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#0b1220] text-white lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen overflow-hidden border-r border-relay-line bg-[#101a2a] p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="pointer-events-none absolute -right-32 top-1/4 h-96 w-96 rounded-full bg-relay-mint/10 blur-3xl" />
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-relay-mint text-relay-ink"><Activity size={23}/></span>
            <span><span className="block text-xl font-semibold tracking-tight">RelayOS</span><span className="block text-xs text-relay-muted">by IHEETII Technologies</span></span>
          </Link>
        </div>
        <div className="relative max-w-xl">
          <div className="text-xs font-semibold uppercase tracking-[.22em] text-relay-mint">Business workflow intelligence</div>
          <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Your business runs on workflows. Make sure they keep working.</h1>
          <p className="mt-6 max-w-lg text-base leading-8 text-slate-400">Monitor the steps behind your customer experience, catch failures earlier and give your team the clarity to act.</p>
          <div className="mt-10 space-y-4">
            {["See every important event in context","Know when an expected step does not happen","Investigate issues from one connected timeline"].map((item) => <div key={item} className="flex items-center gap-3 text-sm text-slate-300"><CheckCircle2 size={17} className="shrink-0 text-relay-mint"/>{item}</div>)}
          </div>
        </div>
        <div className="relative flex items-center gap-2 text-xs text-relay-muted"><ShieldCheck size={15} className="text-relay-mint"/> Secure access to your private workspace</div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-12 inline-flex items-center gap-2 text-sm text-relay-muted transition hover:text-relay-mint lg:hidden"><ArrowLeft size={16}/> Back to RelayOS</Link>
          <div className="mb-10">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-relay-mint hover:text-white"><ArrowLeft size={15}/> Return to homepage</Link>
            <div className="mt-8 text-xs font-semibold uppercase tracking-[.2em] text-relay-mint">Welcome back</div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Sign in to RelayOS</h2>
            <p className="mt-3 text-sm leading-6 text-relay-muted">Enter your work email. We will send you a secure, passwordless sign in link.</p>
          </div>

          <form onSubmit={submit} className="rounded-2xl border border-relay-line bg-relay-panel p-6 sm:p-8">
            <label className="mb-2 block text-sm font-medium text-slate-200" htmlFor="email">Work email address</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-relay-mint focus:ring-2 focus:ring-relay-mint/10"/>
            <button disabled={loading || sent} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-relay-mint px-4 py-3.5 text-sm font-semibold text-relay-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <><LoaderCircle size={17} className="animate-spin"/> Sending secure link...</> : sent ? <>Link sent <CheckCircle2 size={17}/></> : <>Email me a sign in link <ArrowRight size={17}/></>}
            </button>
            {message && <p role="status" className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-900/60 bg-emerald-950/30 p-3 text-sm leading-6 text-emerald-300"><CheckCircle2 size={17} className="mt-1 shrink-0"/>{message}</p>}
            {error && <p role="alert" className="mt-4 rounded-xl border border-red-900/60 bg-red-950/30 p-3 text-sm leading-6 text-red-300">{error}</p>}
          </form>

          <p className="mt-6 text-center text-xs leading-6 text-relay-muted">By continuing, you agree to use RelayOS in accordance with the workspace terms and privacy policy.</p>
          <div className="mt-12 border-t border-relay-line pt-6 text-center text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</div>
        </div>
      </section>
    </main>
  );
}
