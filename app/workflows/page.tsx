"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowRight, LoaderCircle, Plus, Workflow } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Monitor = {
  id: string;
  name: string;
  trigger_event_type: string;
  expected_steps: { key?: string; event_type: string }[];
  completion_sla_seconds: number;
  is_active: boolean;
  created_at: string;
};

export default function WorkflowsPage() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [name, setName] = useState("");
  const [triggerEvent, setTriggerEvent] = useState("");
  const [expectedEvent, setExpectedEvent] = useState("");
  const [slaMinutes, setSlaMinutes] = useState("5");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadMonitors = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const { data: membership, error: membershipError } = await supabase
      .from("memberships")
      .select("organization_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();
    if (membershipError || !membership?.organization_id) {
      window.location.href = "/onboarding";
      return;
    }
    setOrganizationId(membership.organization_id);
    const { data, error: monitorError } = await supabase
      .from("workflows")
      .select("id,name,trigger_event_type,expected_steps,completion_sla_seconds,is_active,created_at")
      .eq("organization_id", membership.organization_id)
      .order("created_at", { ascending: false });
    if (monitorError) setError(monitorError.message);
    else setMonitors((data ?? []) as Monitor[]);
    setLoading(false);
  }, []);

  useEffect(() => { loadMonitors(); }, [loadMonitors]);

  async function createMonitor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId) return;
    setCreating(true);
    setError("");
    setNotice("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error: createError } = await supabase.from("workflows").insert({
      organization_id: organizationId,
      created_by: user?.id,
      name: name.trim(),
      trigger_event_type: triggerEvent.trim(),
      correlation_field: "correlation_id",
      expected_steps: [{ key: "expected-1", event_type: expectedEvent.trim() }],
      completion_sla_seconds: Number(slaMinutes) * 60,
      is_active: true,
    });
    if (createError) {
      setError(createError.message);
      setCreating(false);
      return;
    }
    setName("");
    setTriggerEvent("");
    setExpectedEvent("");
    setSlaMinutes("5");
    setNotice("Your workflow monitor is active. Send both events with the same correlation_id to test it.");
    await loadMonitors();
    setCreating(false);
  }

  return (
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-relay-muted hover:text-relay-mint"><ArrowLeft size={16} /> Back to workspace</Link>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div><div className="text-sm font-medium text-relay-mint">OUTCOME MONITORING</div><h1 className="mt-2 text-3xl font-semibold">Workflow monitors</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-relay-muted">Tell RelayOS which event starts a business process, what should happen next, and how long the outcome may take.</p></div>
          <div className="flex items-center gap-2 rounded-full border border-relay-line px-3 py-2 text-xs text-relay-muted"><Workflow size={15} className="text-relay-mint" /> Outcome tracking</div>
        </div>

        <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6">
          <div className="flex items-center gap-2"><Plus size={18} className="text-relay-mint" /><h2 className="font-semibold">Create a workflow monitor</h2></div>
          <p className="mt-2 text-sm leading-6 text-relay-muted">Example: lead.created should be followed by appointment.booked within five minutes. Both events must carry the same correlation_id.</p>
          <form onSubmit={createMonitor} className="mt-6 space-y-4">
            <div><label htmlFor="monitor-name" className="mb-2 block text-sm text-slate-300">Monitor name</label><input id="monitor-name" required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder="Website lead to booked appointment" className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div><label htmlFor="trigger-event" className="mb-2 block text-sm text-slate-300">Starting event type</label><input id="trigger-event" required value={triggerEvent} onChange={(e) => setTriggerEvent(e.target.value)} placeholder="lead.created" className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /></div>
              <div><label htmlFor="expected-event" className="mb-2 block text-sm text-slate-300">Expected next event</label><input id="expected-event" required value={expectedEvent} onChange={(e) => setExpectedEvent(e.target.value)} placeholder="appointment.booked" className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /></div>
            </div>
            <div className="max-w-xs"><label htmlFor="sla" className="mb-2 block text-sm text-slate-300">Completion window</label><select id="sla" value={slaMinutes} onChange={(e) => setSlaMinutes(e.target.value)} className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint"><option value="1">1 minute</option><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">1 hour</option><option value="240">4 hours</option><option value="1440">24 hours</option></select></div>
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            {notice && <p role="status" className="rounded-xl bg-[#132d2a] p-3 text-sm text-relay-mint">{notice}</p>}
            <button disabled={creating || !organizationId || !name.trim() || !triggerEvent.trim() || !expectedEvent.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink disabled:opacity-50">{creating ? <LoaderCircle size={16} className="animate-spin" /> : <Plus size={16} />} Create monitor <ArrowRight size={16} /></button>
          </form>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2"><Activity size={18} className="text-relay-mint" /><h2 className="font-semibold">Configured monitors</h2><span className="text-xs text-relay-muted">({monitors.length})</span></div>
          {loading ? <div className="flex items-center gap-2 py-10 text-sm text-relay-muted"><LoaderCircle size={17} className="animate-spin" /> Loading monitors...</div> : monitors.length === 0 ? <div className="rounded-2xl border border-dashed border-relay-line p-10 text-center"><Workflow size={26} className="mx-auto text-relay-muted" /><p className="mt-3 text-sm font-medium">No workflow monitors yet</p><p className="mt-1 text-sm text-relay-muted">Create your first monitor to begin checking business outcomes.</p></div> : <div className="space-y-3">{monitors.map((monitor) => <article key={monitor.id} className="rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="font-medium">{monitor.name}</div><span className={monitor.is_active ? "rounded-full bg-emerald-950 px-3 py-1 text-xs text-emerald-300" : "rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400"}>{monitor.is_active ? "Active" : "Paused"}</span></div><div className="mt-4 flex flex-wrap items-center gap-2 text-xs"><span className="rounded-lg bg-[#0c1421] px-3 py-2 font-mono text-slate-300">{monitor.trigger_event_type}</span><ArrowRight size={14} className="text-relay-muted" /><span className="rounded-lg bg-[#0c1421] px-3 py-2 font-mono text-slate-300">{monitor.expected_steps?.[0]?.event_type ?? "No expected event"}</span></div><p className="mt-3 text-xs text-relay-muted">Expected within {monitor.completion_sla_seconds >= 3600 ? `${monitor.completion_sla_seconds / 3600} hours` : `${monitor.completion_sla_seconds / 60} minutes`} · Correlates using correlation_id</p></article>)}</div>}
        </section>
        <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
      </div>
    </main>
  );
}
