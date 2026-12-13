"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, LoaderCircle, RotateCcw, ShieldCheck } from "lucide-react";
import WorkspaceShell from "@/components/workspace-shell";
import { createClient } from "@/lib/supabase/client";

type Incident = { id: string; title: string; severity: string; status: string };
type Recovery = {
  id: string; title: string; description: string | null; action_type: string; status: string;
  resolution_notes: string | null; incident_id: string | null; created_at: string;
  started_at: string | null; completed_at: string | null;
  incidents: { title: string; severity: string } | null;
};

const statusStyles: Record<string, string> = {
  planned: "bg-slate-800 text-slate-300",
  in_progress: "bg-blue-950 text-blue-200",
  verified: "bg-emerald-950 text-emerald-300",
  failed: "bg-red-950 text-red-300",
  cancelled: "bg-slate-800 text-slate-500",
};

export default function RecoveriesPage() {
  const [items, setItems] = useState<Recovery[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [incidentId, setIncidentId] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { window.location.href = "/login"; return; }
    const { data: membership } = await supabase.from("memberships").select("organization_id").eq("user_id", user.id).order("created_at", { ascending: true }).limit(1).maybeSingle();
    if (!membership?.organization_id) { window.location.href = "/onboarding"; return; }
    setOrganizationId(membership.organization_id);
    const [recoveryResult, incidentResult] = await Promise.all([
      supabase.from("recoveries").select("id,title,description,action_type,status,resolution_notes,incident_id,created_at,started_at,completed_at,incidents(title,severity)").eq("organization_id", membership.organization_id).order("created_at", { ascending: false }),
      supabase.from("incidents").select("id,title,severity,status").eq("organization_id", membership.organization_id).in("status", ["open","investigating"]).order("detected_at", { ascending: false }).limit(100),
    ]);
    if (recoveryResult.error) setError(recoveryResult.error.message);
    else setItems((recoveryResult.data ?? []) as unknown as Recovery[]);
    if (incidentResult.error) setError(incidentResult.error.message);
    else setIncidents((incidentResult.data ?? []) as Incident[]);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function createRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving("new"); setError(""); setNotice("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error: insertError } = await supabase.from("recoveries").insert({
      organization_id: organizationId,
      incident_id: incidentId || null,
      title: title.trim(),
      description: description.trim() || null,
      action_type: "manual",
      created_by: user?.id,
    });
    if (insertError) setError(insertError.message);
    else {
      setTitle(""); setDescription(""); setIncidentId("");
      setNotice("Recovery plan created. Carry out the corrective action in the connected system, then record the outcome here.");
      await load();
    }
    setSaving("");
  }

  async function updateRecovery(item: Recovery, status: "in_progress" | "verified" | "failed" | "cancelled") {
    const resolution = (notes[item.id] ?? "").trim();
    if ((status === "verified" || status === "failed") && resolution.length < 8) {
      setError("Add at least 8 characters of outcome evidence before recording a verified or failed recovery.");
      return;
    }
    setSaving(item.id); setError(""); setNotice("");
    const supabase = createClient();
    const now = new Date().toISOString();
    const update: Record<string, string | null> = { status };
    if (status === "in_progress") update.started_at = item.started_at ?? now;
    if (status === "verified" || status === "failed") {
      update.completed_at = now;
      update.resolution_notes = resolution;
    }
    if (status === "cancelled") update.completed_at = now;
    const { error: updateError } = await supabase.from("recoveries").update(update).eq("id", item.id).eq("organization_id", organizationId);
    if (updateError) setError(updateError.message);
    else {
      setNotice(status === "verified" ? "Recovery marked verified with your recorded evidence." : "Recovery status updated.");
      await load();
    }
    setSaving("");
  }

  const counts = ["planned","in_progress","verified","failed"].map((status) => ({ status, count: items.filter((item) => item.status === status).length }));

  return (
    <WorkspaceShell active="recoveries">
      <main className="min-h-screen px-6 py-8 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <div><div className="text-sm font-medium text-relay-mint">INCIDENT RESPONSE</div><h1 className="mt-2 text-3xl font-semibold">Recoveries</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-relay-muted">Coordinate corrective actions, track attempts and record evidence that a business process has recovered.</p></div>
            <Link href="/investigations" className="inline-flex items-center gap-2 rounded-xl border border-relay-line px-4 py-3 text-sm text-slate-200 hover:border-relay-mint">Open investigations <ArrowRight size={15} /></Link>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {counts.map(({status,count}) => <div key={status} className="rounded-2xl border border-relay-line bg-relay-panel p-4"><div className="text-xs capitalize text-relay-muted">{status.replace("_"," ")}</div><div className="mt-2 text-2xl font-semibold">{count}</div></div>)}
          </div>

          {error && <p role="alert" className="mt-5 rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}
          {notice && <p role="status" className="mt-5 rounded-xl border border-emerald-900 bg-emerald-950/30 p-3 text-sm text-emerald-300">{notice}</p>}

          <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6">
            <div className="flex items-center gap-2"><RotateCcw size={18} className="text-relay-mint" /><h2 className="font-semibold">Create a recovery plan</h2></div>
            <p className="mt-2 text-sm leading-6 text-relay-muted">Describe the corrective action your team needs to perform. RelayOS tracks the plan and its recorded outcome. It does not yet execute actions inside third-party apps automatically.</p>
            <form onSubmit={(event) => void createRecovery(event)} className="mt-5 space-y-4">
              <div><label htmlFor="recovery-title" className="mb-2 block text-sm text-slate-300">Recovery action</label><input id="recovery-title" required minLength={3} maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Retry the failed CRM contact sync" className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /></div>
              <div><label htmlFor="recovery-description" className="mb-2 block text-sm text-slate-300">Instructions or context</label><textarea id="recovery-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Document what needs to be checked or corrected in the source system..." className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /></div>
              <div className="max-w-xl"><label htmlFor="recovery-incident" className="mb-2 block text-sm text-slate-300">Related incident (optional)</label><select id="recovery-incident" value={incidentId} onChange={(e) => setIncidentId(e.target.value)} className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint"><option value="">No linked incident</option>{incidents.map((incident) => <option key={incident.id} value={incident.id}>{incident.title} · {incident.severity}</option>)}</select></div>
              <button disabled={saving === "new" || !organizationId || title.trim().length < 3} className="inline-flex items-center gap-2 rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink disabled:opacity-50">{saving === "new" ? <LoaderCircle size={16} className="animate-spin" /> : <RotateCcw size={16} />} Create recovery plan</button>
            </form>
          </section>

          <section className="mt-8">
            <div className="mb-4 flex items-center gap-2"><ShieldCheck size={18} className="text-relay-mint" /><h2 className="font-semibold">Recovery activity</h2><span className="text-xs text-relay-muted">({items.length})</span></div>
            {loading ? <div className="flex items-center gap-2 py-12 text-sm text-relay-muted"><LoaderCircle size={17} className="animate-spin" /> Loading recovery records...</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-relay-line p-12 text-center"><ShieldCheck size={30} className="mx-auto text-relay-muted" /><h3 className="mt-3 font-medium">No recovery plans yet</h3><p className="mt-2 text-sm text-relay-muted">Create a plan above when an incident needs a corrective action.</p></div> : <div className="space-y-4">{items.map((item) => <article key={item.id} className="rounded-2xl border border-relay-line bg-relay-panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.title}</h3><span className={`rounded-full px-3 py-1 text-xs capitalize ${statusStyles[item.status] ?? statusStyles.planned}`}>{item.status.replace("_"," ")}</span></div>{item.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-relay-muted">{item.description}</p>}<p className="mt-3 flex items-center gap-1 text-xs text-relay-muted"><Clock3 size={13} /> Created {new Date(item.created_at).toLocaleString()}</p>{item.incidents && <p className="mt-2 text-xs text-relay-muted">Linked incident: {item.incidents.title} · {item.incidents.severity}</p>}</div></div>
              {item.resolution_notes && <div className="mt-4 rounded-xl bg-[#0c1421] p-4"><div className="text-xs font-medium text-relay-mint">RECORDED OUTCOME</div><p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{item.resolution_notes}</p></div>}
              {["planned","in_progress"].includes(item.status) && <div className="mt-5 border-t border-relay-line pt-4"><label htmlFor={`notes-${item.id}`} className="mb-2 block text-sm text-slate-300">Outcome evidence</label><textarea id={`notes-${item.id}`} value={notes[item.id] ?? ""} onChange={(e) => setNotes((old) => ({...old,[item.id]:e.target.value}))} rows={2} placeholder="Describe the checks performed and the evidence that the process is working again..." className="w-full rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /><div className="mt-3 flex flex-wrap gap-2">{item.status === "planned" && <button disabled={saving === item.id} onClick={() => void updateRecovery(item,"in_progress")} className="rounded-xl border border-relay-line px-4 py-2.5 text-sm text-slate-200 disabled:opacity-50">Start recovery</button>}<button disabled={saving === item.id} onClick={() => void updateRecovery(item,"verified")} className="inline-flex items-center gap-2 rounded-xl bg-relay-mint px-4 py-2.5 text-sm font-semibold text-relay-ink disabled:opacity-50"><CheckCircle2 size={15} /> Verify recovery</button><button disabled={saving === item.id} onClick={() => void updateRecovery(item,"failed")} className="rounded-xl border border-red-900 px-4 py-2.5 text-sm text-red-300 disabled:opacity-50">Record failure</button><button disabled={saving === item.id} onClick={() => void updateRecovery(item,"cancelled")} className="rounded-xl border border-relay-line px-4 py-2.5 text-sm text-relay-muted disabled:opacity-50">Cancel plan</button></div></div>}
            </article>)}</div>}
          </section>
          <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
        </div>
      </main>
    </WorkspaceShell>
  );
}
