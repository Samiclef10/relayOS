"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Activity, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const router = useRouter();
  const [workspaceName, setWorkspaceName] = useState("");
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function checkSession() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) {
        router.replace("/login");
        return;
      }
      const { data: membership } = await supabase
        .from("memberships")
        .select("organization_id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();
      if (!active) return;
      if (membership?.organization_id) {
        router.replace("/dashboard");
        return;
      }
      setChecking(false);
    }
    checkSession();
    return () => { active = false; };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const supabase = createClient();
    const { data, error: createError } = await supabase.rpc("create_workspace", {
      _name: workspaceName.trim(),
    });
    if (createError) {
      setError(createError.message);
      setLoading(false);
      return;
    }
    if (!data) {
      setError("Your workspace could not be created. Please try again.");
      setLoading(false);
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  if (checking) {
    return <main className="grid min-h-screen place-items-center text-sm text-relay-muted"><LoaderCircle className="mr-2 inline animate-spin" size={18} /> Preparing your workspace...</main>;
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <section className="w-full max-w-lg rounded-2xl border border-relay-line bg-relay-panel p-8 md:p-10">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-relay-mint"><Activity size={18} /> RelayOS</Link>
        <div className="mt-10 text-xs font-semibold uppercase tracking-[.18em] text-relay-mint">First, your workspace</div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Where should we start?</h1>
        <p className="mt-3 text-sm leading-6 text-relay-muted">Create a workspace for your business or team. You can invite people and connect your tools later.</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label htmlFor="workspace" className="block text-sm font-medium text-slate-200">Workspace name</label>
          <input id="workspace" autoFocus minLength={2} maxLength={120} required value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} placeholder="e.g. Acme Operations" className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none transition focus:border-relay-mint" />
          {error && <p role="alert" className="rounded-xl border border-red-900/60 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}
          <button disabled={loading || workspaceName.trim().length < 2} className="flex w-full items-center justify-center gap-2 rounded-xl bg-relay-mint px-4 py-3 text-sm font-semibold text-relay-ink disabled:cursor-not-allowed disabled:opacity-50">
            {loading ? <><LoaderCircle size={17} className="animate-spin" /> Creating workspace...</> : <>Create workspace <ArrowRight size={17} /></>}
          </button>
        </form>
        <p className="mt-7 text-xs leading-5 text-relay-muted">Your workspace is private to its members. You will be its owner and can manage access as your team grows.</p>
      </section>
    </main>
  );
}
