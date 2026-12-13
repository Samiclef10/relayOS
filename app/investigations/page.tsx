"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, LoaderCircle, Search, ShieldAlert } from "lucide-react";
import WorkspaceShell from "@/components/workspace-shell";
import { createClient } from "@/lib/supabase/client";

type Investigation = {
  id: string;
  title: string;
  description: string | null;
  severity: string;
  status: string;
  detected_at: string;
  event_id: string | null;
  events: { event_type: string; source: string | null; correlation_id: string | null; payload: Record<string, unknown>; received_at: string } | null;
  diagnoses: { id: string; summary: string; likely_causes: string[]; recommended_actions: string[]; confidence: number | null; created_at: string; model_name: string | null }[];
};

export default function InvestigationsPage() {
  const [items, setItems] = useState<Investigation[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [expandedId, setExpandedId] = useState("");
  const [findings, setFindings] = useState<Record<string, string>>({});
  const [causes, setCauses] = useState<Record<string, string>>({});
  const [actions, setActions] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { window.location.href = "/login"; return; }
    const { data: membership } = await supabase.from("memberships").select("organization_id").eq("user_id", user.id).order("created_at", { ascending: true }).limit(1).maybeSingle();
    if (!membership?.organization_id) { window.location.href = "/onboarding"; return; }
    setOrganizationId(membership.organization_id);
    const { data, error: queryError } = await supabase.from("incidents")
      .select("id,title,description,severity,status,detected_at,event_id,events(event_type,source,correlation_id,payload,received_at),diagnoses(id,summary,likely_causes,recommended_actions,confidence,created_at,model_name)")
      .eq("organization_id", membership.organization_id)
      .in("status", ["open", "investigating"])
      .order("detected_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setItems((data ?? []) as unknown as Investigation[]);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function changeStatus(item: Investigation, status: "investigating" | "resolved") {
    setSavingId(item.id); setError(""); setNotice("");
    const supabase = createClient();
    const { error: updateError } = await supabase.from("incidents").update({
      status,
      resolved_at: status === "resolved" ? new Date().toISOString() : null,
    }).eq("id", item.id).eq("organization_id", organizationId);
    if (updateError) setError(updateError.message);
    else { setNotice(status === "resolved" ? "Incident marked as resolved." : "Investigation started. Add findings and recommended actions below."); await load(); }
    setSavingId("");
  }

  async function saveFinding(event: FormEvent<HTMLFormElement>, item: Investigation) {
    event.preventDefault();
    const summary = (findings[item.id] ?? "").trim();
    if (!summary) return;
    setSavingId(item.id); setError(""); setNotice("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const split = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);
    const { error: insertError } = await supabase.from("diagnoses").insert({
      organization_id: organizationId,
      incident_id: item.id,
      summary,
      likely_causes: split(causes[item.id] ?? ""),
      recommended_actions: split(actions[item.id] ?? ""),
      model_name: "manual-investigation",
      confidence: null,
    });
    if (insertError) setError(insertError.message);
    else {
      setFindings((old) => ({ ...old, [item.id]: "" }));
      setCauses((old) => ({ ...old, [item.id]: "" }));
      setActions((old) => ({ ...old, [item.id]: "" }));
      setNotice("Investigation findings saved.");
      await load();
    }
    setSavingId("");
  }

  return (
    <WorkspaceShell active="investigations">
      <main className="min-h-screen px-6 py-8 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <div><div className="text-sm font-medium text-relay-mint">INCIDENT RESPONSE</div><h1 className="mt-2 text-3xl font-semibold">Investigations</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-relay-muted">Examine the event that triggered an incident, record likely causes, and document the next steps before recovery.</p></div>
            <Link href="/incidents" className="inline-flex items-center gap-2 rounded-xl border border-relay-line px-4 py-3 text-sm text-slate-200 hover:border-relay-mint">View all incidents <ArrowRight size={15} /></Link>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-relay-line bg-relay-panel p-4"><div className="text-xs text-relay-muted">Awaiting investigation</div><div className="mt-2 text-2xl font-semibold">{items.filter((item) => item.status === "open").length}</div></div>
            <div className="rounded-2xl border border-relay-line bg-relay-panel p-4"><div className="text-xs text-relay-muted">In progress</div><div className="mt-2 text-2xl font-semibold">{items.filter((item) => item.status === "investigating").length}</div></div>
            <div className="rounded-2xl border border-relay-line bg-relay-panel p-4"><div className="text-xs text-relay-muted">Total active cases</div><div className="mt-2 text-2xl font-semibold">{items.length}</div></div>
          </div>

          {error && <p role="alert" className="mt-5 rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}
          {notice && <p role="status" className="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/30 p-3 text-sm text-emerald-300">{notice}</p>}

          <section className="mt-8">
            <div className="mb-4 flex items-center gap-2"><Search size={18} className="text-relay-mint" /><h2 className="font-semibold">Active investigations</h2><span className="text-xs text-relay-muted">({items.length})</span></div>
            {loading ? <div className="flex items-center gap-2 py-12 text-sm text-relay-muted"><LoaderCircle className="animate-spin" size={17} /> Loading investigation records...</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-relay-line p-12 text-center"><ShieldAlert size={30} className="mx-auto text-relay-muted" /><h3 className="mt-3 font-medium">No active investigations</h3><p className="mt-2 text-sm text-relay-muted">When RelayOS detects a workflow failure or missed outcome, the case will appear here.</p><Link href="/workflows" className="mt-5 inline-flex items-center gap-2 text-sm text-relay-mint">Configure workflow monitors <ArrowRight size={15} /></Link></div> : <div className="space-y-4">{items.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border border-relay-line bg-relay-panel">
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.title}</h3><span className="rounded-full bg-amber-950/70 px-2.5 py-1 text-xs capitalize text-amber-200">{item.severity}</span><span className="rounded-full bg-[#203248] px-2.5 py-1 text-xs capitalize text-slate-300">{item.status}</span></div>{item.description && <p className="mt-2 text-sm leading-6 text-relay-muted">{item.description}</p>}<p className="mt-3 flex items-center gap-1 text-xs text-relay-muted"><Clock3 size={13} /> Detected {new Date(item.detected_at).toLocaleString()}</p></div><button onClick={() => setExpandedId(expandedId === item.id ? "" : item.id)} className="rounded-lg border border-relay-line px-3 py-2 text-xs text-relay-mint">{expandedId === item.id ? "Close investigation" : "Investigate case"}</button></div>
                {expandedId === item.id && <div className="mt-5 border-t border-relay-line pt-5">
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl bg-[#0c1421] p-4"><h4 className="text-sm font-semibold">Triggering event</h4>{item.events ? <><p className="mt-2 font-mono text-sm text-relay-mint">{item.events.event_type}</p><p className="mt-1 text-xs text-relay-muted">Source: {item.events.source ?? "Not specified"} · Correlation: {item.events.correlation_id ?? "Not supplied"}</p><details className="mt-3"><summary className="cursor-pointer text-xs text-relay-mint">Inspect event payload</summary><pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs leading-5 text-slate-300">{JSON.stringify(item.events.payload, null, 2)}</pre></details></> : <p className="mt-2 text-sm text-relay-muted">No triggering event is linked to this incident.</p>}</div>
                    <div className="rounded-xl bg-[#0c1421] p-4"><h4 className="text-sm font-semibold">Previous findings</h4>{item.diagnoses?.length ? <div className="mt-3 space-y-3">{item.diagnoses.map((diagnosis) => <div key={diagnosis.id} className="border-l-2 border-relay-mint pl-3"><p className="text-sm">{diagnosis.summary}</p>{diagnosis.likely_causes?.length > 0 && <p className="mt-2 text-xs text-relay-muted">Likely causes: {diagnosis.likely_causes.join(" · ")}</p>}{diagnosis.recommended_actions?.length > 0 && <p className="mt-1 text-xs text-relay-muted">Suggested actions: {diagnosis.recommended_actions.join(" · ")}</p>}<p className="mt-1 text-[11px] text-relay-muted">{diagnosis.model_name === "manual-investigation" ? "Recorded by workspace member" : "Diagnostic record"}</p></div>)}</div> : <p className="mt-2 text-sm text-relay-muted">No findings recorded yet. Add what you discover below.</p>}</div>
                  </div>
                  <form onSubmit={(event) => void saveFinding(event, item)} className="mt-5 space-y-3">
                    <h4 className="text-sm font-semibold">Record investigation findings</h4>
                    <textarea required value={findings[item.id] ?? ""} onChange={(e) => setFindings((old) => ({ ...old, [item.id]: e.target.value }))} placeholder="What happened? Record the evidence and your findings..." rows={3} className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" />
                    <div className="grid gap-3 md:grid-cols-2"><textarea value={causes[item.id] ?? ""} onChange={(e) => setCauses((old) => ({ ...old, [item.id]: e.target.value }))} placeholder="Likely causes, one per line" rows={3} className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /><textarea value={actions[item.id] ?? ""} onChange={(e) => setActions((old) => ({ ...old, [item.id]: e.target.value }))} placeholder="Recommended next steps, one per line" rows={3} className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /></div>
                    <div className="flex flex-wrap gap-2"><button disabled={savingId === item.id || !findings[item.id]?.trim()} className="rounded-xl bg-relay-mint px-4 py-2.5 text-sm font-semibold text-relay-ink disabled:opacity-50">{savingId === item.id ? "Saving..." : "Save findings"}</button>{item.status === "open" && <button type="button" disabled={savingId === item.id} onClick={() => void changeStatus(item, "investigating")} className="rounded-xl border border-relay-line px-4 py-2.5 text-sm text-slate-200 disabled:opacity-50">Start investigation</button>}{item.status === "investigating" && <button type="button" disabled={savingId === item.id} onClick={() => void changeStatus(item, "resolved")} className="inline-flex items-center gap-2 rounded-xl border border-emerald-900 px-4 py-2.5 text-sm text-emerald-300 disabled:opacity-50"><CheckCircle2 size={15} /> Mark resolved</button>}</div>
                  </form>
                </div>}
              </div>
            </article>)}</div>}
          </section>
          <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
        </div>
      </main>
    </WorkspaceShell>
  );
}
