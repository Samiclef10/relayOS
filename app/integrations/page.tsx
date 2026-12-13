"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, Cable, CheckCircle2, CircleAlert, LoaderCircle, Plus, RadioTower, Workflow } from "lucide-react";
import WorkspaceShell from "@/components/workspace-shell";
import { createClient } from "@/lib/supabase/client";

type Integration = {
  id: string;
  name: string;
  provider: string;
  status: "active" | "paused" | "error" | "pending";
  endpoint_id: string | null;
  created_at: string;
  endpoint?: { name: string; public_id: string; last_received_at: string | null } | null;
};

type IntegrationRow = Omit<Integration, "endpoint"> & {
  endpoints: { name: string; public_id: string; last_received_at: string | null } | { name: string; public_id: string; last_received_at: string | null }[] | null;
};

const upcoming = [
  { name: "GoHighLevel", detail: "CRM events, contacts, opportunities and workflow outcomes" },
  { name: "HubSpot", detail: "Contacts, deals, lifecycle changes and automation events" },
  { name: "Zapier", detail: "Receive events from connected Zapier workflows" },
  { name: "Make", detail: "Monitor scenarios and downstream outcomes" },
  { name: "n8n", detail: "Track workflow executions and business events" },
];

export default function IntegrationsPage() {
  const [items, setItems] = useState<Integration[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { window.location.href = "/login"; return; }
    const { data: membership, error: membershipError } = await supabase
      .from("memberships").select("organization_id").eq("user_id", user.id).limit(1).maybeSingle();
    if (membershipError || !membership?.organization_id) { window.location.href = "/onboarding"; return; }
    setOrganizationId(membership.organization_id);
    const { data, error: queryError } = await supabase
      .from("integrations")
      .select("id,name,provider,status,endpoint_id,created_at,endpoints(name,public_id,last_received_at)")
      .eq("organization_id", membership.organization_id)
      .order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setItems(((data ?? []) as unknown as IntegrationRow[]).map((row) => ({ ...row, endpoint: Array.isArray(row.endpoints) ? row.endpoints[0] ?? null : row.endpoints })));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function createWebhook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId || creating) return;
    setCreating(true); setError(""); setNotice("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const randomBytes = new Uint8Array(32);
    window.crypto.getRandomValues(randomBytes);
    const secret = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
    const secretHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const label = name.trim();
    const { data: endpoint, error: endpointError } = await supabase.from("endpoints")
      .insert({ organization_id: organizationId, created_by: user?.id, name: label, secret_hash: secretHash })
      .select("id,public_id").single();
    if (endpointError || !endpoint) {
      setError(endpointError?.message ?? "Could not create the event endpoint.");
      setCreating(false); return;
    }
    const { error: integrationError } = await supabase.from("integrations").insert({
      organization_id: organizationId, endpoint_id: endpoint.id, provider: "webhook",
      name: label, status: "active", created_by: user?.id,
    });
    if (integrationError) {
      await supabase.from("endpoints").delete().eq("id", endpoint.id);
      setError(integrationError.message); setCreating(false); return;
    }
    setName("");
    setNotice("Webhook connection created. Open Endpoints to copy its one time secret and setup instructions.");
    await load();
    setCreating(false);
  }

  const statusStyle: Record<Integration["status"], string> = {
    active: "bg-emerald-950 text-emerald-300",
    paused: "bg-slate-800 text-slate-300",
    error: "bg-red-950 text-red-300",
    pending: "bg-amber-950 text-amber-200",
  };

  return (
    <WorkspaceShell active="integrations">
      <main className="min-h-screen px-6 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-relay-mint">CONNECTED SYSTEMS</div>
              <h1 className="mt-2 text-3xl font-semibold">Integrations</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-relay-muted">Bring events from your business tools into RelayOS, then monitor whether the expected outcomes actually happen.</p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-relay-line px-3 py-2 text-xs text-relay-muted"><Cable size={15} className="text-relay-mint" /> Connection hub</div>
          </div>

          <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6">
            <div className="flex items-center gap-2"><Plus size={18} className="text-relay-mint" /><h2 className="font-semibold">Add a webhook connection</h2></div>
            <p className="mt-2 text-sm leading-6 text-relay-muted">Create a secure RelayOS event destination for any app that can send an HTTP webhook. Your endpoint secret is generated securely and is only shown once on the Endpoints page immediately after creation.</p>
            <form onSubmit={createWebhook} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="Connection name, e.g. Website lead events" className="min-w-0 flex-1 rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" />
              <button disabled={creating || !organizationId || name.trim().length < 2} className="inline-flex items-center justify-center gap-2 rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink disabled:opacity-50">{creating ? <LoaderCircle size={16} className="animate-spin" /> : <Plus size={16} />} {creating ? "Creating..." : "Create connection"}</button>
            </form>
            {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
            {notice && <p role="status" className="mt-4 flex items-center gap-2 text-sm text-emerald-300"><CheckCircle2 size={16} /> {notice} <Link href="/endpoints" className="underline">Open Endpoints</Link></p>}
          </section>

          <section className="mt-8">
            <div className="mb-4 flex items-center gap-2"><Activity size={18} className="text-relay-mint" /><h2 className="font-semibold">Your connections</h2><span className="text-xs text-relay-muted">({items.length})</span></div>
            {loading ? <div className="flex items-center gap-2 py-10 text-sm text-relay-muted"><LoaderCircle size={17} className="animate-spin" /> Loading integrations...</div>
              : items.length === 0 ? <div className="rounded-2xl border border-dashed border-relay-line p-10 text-center"><RadioTower size={26} className="mx-auto text-relay-muted" /><p className="mt-3 text-sm font-medium">No integrations connected yet</p><p className="mt-1 text-sm text-relay-muted">Create a webhook connection to start sending events into RelayOS.</p></div>
              : <div className="space-y-3">{items.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-relay-line bg-relay-panel p-5">
                <div><div className="font-medium">{item.name}</div><div className="mt-1 text-xs text-relay-muted">Webhook event source {item.endpoint?.public_id ? <span className="font-mono">· {item.endpoint.public_id}</span> : ""}</div><div className="mt-2 text-xs text-relay-muted">{item.endpoint?.last_received_at ? "Last event " + new Date(item.endpoint.last_received_at).toLocaleString() : "Waiting for its first event"}</div></div>
                <div className="flex items-center gap-3"><span className={"rounded-full px-3 py-1 text-xs " + statusStyle[item.status]}>{item.status}</span><Link href="/endpoints" className="inline-flex items-center gap-1 text-sm text-relay-mint hover:underline">Manage endpoint <ArrowUpRight size={14} /></Link></div>
              </article>)}</div>}
          </section>

          <section className="mt-10">
            <div className="mb-4 flex items-center gap-2"><Workflow size={18} className="text-relay-mint" /><h2 className="font-semibold">Platform connectors</h2></div>
            <p className="mb-4 text-sm leading-6 text-relay-muted">These direct connectors are planned next. They are not represented as connected until their authentication and event synchronization are implemented and tested.</p>
            <div className="grid gap-3 sm:grid-cols-2">{upcoming.map((item) => <article key={item.name} className="rounded-2xl border border-relay-line bg-relay-panel p-5">
              <div className="flex items-center justify-between gap-3"><h3 className="font-medium">{item.name}</h3><span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">Coming soon</span></div>
              <p className="mt-2 text-sm leading-6 text-relay-muted">{item.detail}</p>
            </article>)}</div>
          </section>

          <div className="mt-8 rounded-2xl border border-relay-line p-5 text-sm leading-6 text-relay-muted"><div className="flex items-center gap-2 font-medium text-slate-200"><CircleAlert size={16} className="text-relay-mint" /> What a connection means</div><p className="mt-2">A connection lets a system send events to RelayOS. It does not by itself prove that a downstream action succeeded. Workflow monitors compare received events against the outcomes you define.</p></div>
          <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
        </div>
      </main>
    </WorkspaceShell>
  );
}
