"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, Cable, CheckCircle2, Copy, LoaderCircle, Plus, RadioTower, Send, Workflow } from "lucide-react";
import WorkspaceShell from "@/components/workspace-shell";
import { createClient } from "@/lib/supabase/client";

type Provider = "gohighlevel" | "hubspot" | "zapier" | "make" | "n8n";
type Status = "active" | "paused" | "error" | "pending";
type Integration = { id: string; name: string; provider: string; status: Status; endpoint_id: string | null; created_at: string; endpoint?: { name: string; public_id: string; last_received_at: string | null } | null };
type Row = Omit<Integration, "endpoint"> & { endpoints: { name: string; public_id: string; last_received_at: string | null } | { name: string; public_id: string; last_received_at: string | null }[] | null };
const providers: { id: Provider; name: string; detail: string; eventType: string; steps: string[] }[] = [
  { id: "gohighlevel", name: "GoHighLevel", detail: "Contacts, opportunities, appointments and workflow outcomes", eventType: "gohighlevel.contact.updated", steps: ["Open Automation and create or edit a workflow.", "Add a Custom Webhook action where RelayOS should receive an event.", "Set method to POST and paste the endpoint URL and headers below.", "Send a JSON body with event_type, source, correlation_id and payload. Publish the workflow."] },
  { id: "hubspot", name: "HubSpot", detail: "Contacts, deals, lifecycle changes and automation events", eventType: "hubspot.contact.updated", steps: ["Create or edit a HubSpot workflow. The webhook action may require Operations Hub Professional or Enterprise.", "Add the webhook action and choose POST.", "Paste the RelayOS endpoint URL and authentication headers below.", "Map workflow data into a JSON body, test the action and publish the workflow."] },
  { id: "zapier", name: "Zapier", detail: "Receive events from connected Zapier workflows", eventType: "zapier.step.completed", steps: ["Open your Zap and add Webhooks by Zapier as an action.", "Choose POST and paste the RelayOS endpoint URL.", "Set the two headers shown below and choose JSON payload type.", "Map trigger and action data into the JSON body, test and publish the Zap."] },
  { id: "make", name: "Make", detail: "Monitor scenarios and downstream outcomes", eventType: "make.module.completed", steps: ["Open your scenario and add an HTTP module where you want to report progress.", "Choose Make a request, set POST and paste the RelayOS endpoint URL.", "Add the headers shown below and set the body type to JSON.", "Map scenario data into the JSON body, run a test and activate the scenario."] },
  { id: "n8n", name: "n8n", detail: "Track workflow executions and business events", eventType: "n8n.workflow.completed", steps: ["Open your workflow and add an HTTP Request node at the event point.", "Set POST and paste the RelayOS endpoint URL.", "Add the headers shown below and set the body to JSON.", "Map execution or business data into the JSON body, execute a test and activate the workflow."] },
];

export default function IntegrationsPage() {
  const [items, setItems] = useState<Integration[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<Provider | "">("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [secret, setSecret] = useState("");
  const [publicId, setPublicId] = useState("");
  const [eventType, setEventType] = useState("");
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState("");
  const [testError, setTestError] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { window.location.href = "/login"; return; }
    const { data: membership, error: membershipError } = await supabase.from("memberships").select("organization_id").eq("user_id", user.id).limit(1).maybeSingle();
    if (membershipError || !membership?.organization_id) { window.location.href = "/onboarding"; return; }
    setOrganizationId(membership.organization_id);
    const { data, error: queryError } = await supabase.from("integrations").select("id,name,provider,status,endpoint_id,created_at,endpoints(name,public_id,last_received_at)").eq("organization_id", membership.organization_id).order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setItems(((data ?? []) as unknown as Row[]).map((row) => ({ ...row, endpoint: Array.isArray(row.endpoints) ? row.endpoints[0] ?? null : row.endpoints })));
    setLoading(false);
  }, []);

  useEffect(() => { setOrigin(window.location.origin); load(); }, [load]);
  const selected = providers.find((provider) => provider.id === selectedProvider);
  const endpointUrl = origin + "/api/v1/events";
  const exampleBody = JSON.stringify({ event_type: eventType, source: selectedProvider, correlation_id: "record-123", payload: { record_id: "123", outcome: "completed" } });
  const example = ['curl -X POST "' + endpointUrl + '"', '  -H "Content-Type: application/json"', '  -H "x-relayos-endpoint: ' + publicId + '"', '  -H "Authorization: Bearer ' + secret + '"', "  -d '" + exampleBody + "'"].join(" \\\n");

  async function createConnection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId || !selected || creating) return;
    setCreating(true); setError(""); setTestResult(""); setTestError(""); setSecret(""); setPublicId("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const randomBytes = new Uint8Array(32);
    window.crypto.getRandomValues(randomBytes);
    const generatedSecret = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(generatedSecret));
    const secretHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const label = name.trim();
    const { data: endpoint, error: endpointError } = await supabase.from("endpoints").insert({ organization_id: organizationId, created_by: user?.id, name: label, secret_hash: secretHash }).select("id,public_id").single();
    if (endpointError || !endpoint) { setError(endpointError?.message ?? "Could not create the event endpoint."); setCreating(false); return; }
    const { error: integrationError } = await supabase.from("integrations").insert({ organization_id: organizationId, endpoint_id: endpoint.id, provider: selected.id, name: label, status: "active", created_by: user?.id });
    if (integrationError) {
      await supabase.from("endpoints").delete().eq("id", endpoint.id);
      setError(integrationError.message); setCreating(false); return;
    }
    setSecret(generatedSecret); setPublicId(endpoint.public_id); setEventType(selected.eventType); setName(""); await load(); setCreating(false);
  }

  async function copyExample() {
    try { await navigator.clipboard.writeText(example); setCopied(true); }
    catch { setError("Clipboard access was blocked. Copy the request example manually."); }
  }

  async function sendTestEvent() {
    if (!publicId || !secret || testing) return;
    setTesting(true); setTestResult(""); setTestError("");
    try {
      const response = await fetch(endpointUrl, { method: "POST", headers: { "Content-Type": "application/json", "x-relayos-endpoint": publicId, Authorization: "Bearer " + secret }, body: JSON.stringify({ event_type: "relayos.test", source: "relayos.dashboard", correlation_id: "connector-test-" + crypto.randomUUID(), payload: { message: "Test event sent from RelayOS integrations", provider: selectedProvider, test: true } }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.accepted) setTestError(result.error || "Test event failed with HTTP " + response.status + ".");
      else { setTestResult("Test event accepted. Event ID: " + result.event_id); await load(); }
    } catch { setTestError("Could not reach RelayOS. Check your connection and try again."); }
    finally { setTesting(false); }
  }

  const statusStyle: Record<Status, string> = { active: "bg-emerald-950 text-emerald-300", paused: "bg-slate-800 text-slate-300", error: "bg-red-950 text-red-300", pending: "bg-amber-950 text-amber-200" };
  return (
    <WorkspaceShell active="integrations">
      <main className="min-h-screen px-6 py-8 md:px-10"><div className="mx-auto max-w-5xl">
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4"><div><div className="text-sm font-medium text-relay-mint">CONNECTED SYSTEMS</div><h1 className="mt-2 text-3xl font-semibold">Integrations</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-relay-muted">Connect your business platforms and send their workflow events into RelayOS for monitoring.</p></div><div className="flex items-center gap-2 rounded-full border border-relay-line px-3 py-2 text-xs text-relay-muted"><Cable size={15} className="text-relay-mint" /> Connection hub</div></div>
        <section className="mt-8"><div className="mb-4 flex items-center gap-2"><Workflow size={18} className="text-relay-mint" /><h2 className="font-semibold">Platform connectors</h2></div><p className="mb-4 text-sm leading-6 text-relay-muted">Create a dedicated authenticated event destination for each platform using outbound webhooks or HTTP requests.</p>
          <div className="grid gap-3 sm:grid-cols-2">{providers.map((provider) => <article key={provider.id} className={"rounded-2xl border p-5 " + (selectedProvider === provider.id ? "border-relay-mint bg-[#17283a]" : "border-relay-line bg-relay-panel")}><div className="flex items-center justify-between gap-3"><h3 className="font-medium">{provider.name}</h3><span className="rounded-full bg-emerald-950 px-3 py-1 text-xs text-emerald-300">Webhook setup</span></div><p className="mt-2 text-sm leading-6 text-relay-muted">{provider.detail}</p><button type="button" onClick={() => { setSelectedProvider(provider.id); setSecret(""); setError(""); }} className="mt-4 rounded-lg border border-relay-line px-3 py-2 text-sm text-relay-mint hover:bg-[#203248]">{selectedProvider === provider.id ? "Selected" : "Connect " + provider.name}</button></article>)}</div>
        </section>
        {selected && <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs font-medium uppercase tracking-wider text-relay-mint">NEW CONNECTION</div><h2 className="mt-1 text-xl font-semibold">Connect {selected.name}</h2></div><button type="button" onClick={() => { setSelectedProvider(""); setSecret(""); }} className="text-sm text-relay-muted hover:text-white">Close</button></div>
          {!secret && <><p className="mt-2 text-sm text-relay-muted">Create a dedicated endpoint. RelayOS generates a one time secret and shows the request details after creation.</p><form onSubmit={createConnection} className="mt-5 flex flex-col gap-3 sm:flex-row"><input required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder={selected.name + " connection name"} className="min-w-0 flex-1 rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" /><button disabled={creating || name.trim().length < 2} className="inline-flex items-center justify-center gap-2 rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink disabled:opacity-50">{creating ? <LoaderCircle size={16} className="animate-spin" /> : <Plus size={16} />}{creating ? "Creating..." : "Create connection"}</button></form></>}
          {secret && <><div className="mt-5 rounded-xl border border-amber-700/50 bg-amber-950/20 p-4"><h3 className="font-semibold text-amber-200">Save this secret now</h3><p className="mt-1 text-sm leading-5 text-amber-100/70">It is shown only once. RelayOS stores only its hash. Copy the request example and configure it in {selected.name} before leaving this page.</p><div className="mt-3 break-all rounded-lg bg-[#0c1421] p-3 font-mono text-xs text-amber-100">{secret}</div><button type="button" onClick={copyExample} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-200 px-4 py-2.5 text-sm font-semibold text-amber-950"><Copy size={15}/>{copied ? "Example copied" : "Copy integration example"}</button><div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" onClick={sendTestEvent} disabled={testing} className="inline-flex items-center gap-2 rounded-lg bg-relay-mint px-4 py-2.5 text-sm font-semibold text-relay-ink disabled:opacity-60">{testing ? <LoaderCircle size={15} className="animate-spin"/> : <Send size={15}/>} {testing ? "Sending test event..." : "Send test event"}</button><Link href="/events" className="text-sm text-relay-mint hover:underline">View received events</Link></div>{testResult && <p role="status" className="mt-3 flex items-center gap-2 text-sm text-emerald-300"><CheckCircle2 size={16}/>{testResult}</p>}{testError && <p role="alert" className="mt-3 text-sm text-red-300">{testError}</p>}</div>
            <div className="mt-5"><h3 className="font-medium">Setup in {selected.name}</h3><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-relay-muted">{selected.steps.map((step) => <li key={step}>{step}</li>)}</ol><div className="mt-4 rounded-xl border border-relay-line p-3"><div className="text-xs text-relay-muted">POST URL</div><div className="mt-1 break-all font-mono text-xs">{endpointUrl}</div></div><div className="mt-3 rounded-xl border border-relay-line p-3"><div className="text-xs text-relay-muted">Headers</div><div className="mt-1 break-all font-mono text-xs">x-relayos-endpoint: {publicId}</div><div className="mt-1 break-all font-mono text-xs">Authorization: Bearer {secret}</div></div><pre className="mt-3 overflow-x-auto rounded-xl bg-[#0c1421] p-4 text-xs leading-6 text-slate-300">{example}</pre></div></>}
          {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
        </section>}
        <section className="mt-10"><div className="mb-4 flex items-center gap-2"><Activity size={18} className="text-relay-mint"/><h2 className="font-semibold">Your connections</h2><span className="text-xs text-relay-muted">({items.length})</span></div>
          {loading ? <div className="flex items-center gap-2 py-10 text-sm text-relay-muted"><LoaderCircle size={17} className="animate-spin"/> Loading integrations...</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-relay-line p-10 text-center"><RadioTower size={26} className="mx-auto text-relay-muted"/><p className="mt-3 text-sm font-medium">No integrations connected yet</p><p className="mt-1 text-sm text-relay-muted">Choose a platform above to create your first connection.</p></div> : <div className="space-y-3">{items.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-relay-line bg-relay-panel p-5"><div><div className="font-medium">{item.name}</div><div className="mt-1 text-xs text-relay-muted">{providers.find((provider) => provider.id === item.provider)?.name ?? "Webhook"} event source {item.endpoint?.public_id ? <span className="font-mono">· {item.endpoint.public_id}</span> : ""}</div><div className="mt-2 text-xs text-relay-muted">{item.endpoint?.last_received_at ? "Last event " + new Date(item.endpoint.last_received_at).toLocaleString() : "Waiting for its first event"}</div></div><div className="flex items-center gap-3"><span className={"rounded-full px-3 py-1 text-xs " + statusStyle[item.status]}>{item.status}</span><Link href="/endpoints" className="inline-flex items-center gap-1 text-sm text-relay-mint hover:underline">Manage endpoint <ArrowUpRight size={14}/></Link></div></article>)}</div>}
        </section>
        <div className="mt-8 rounded-2xl border border-relay-line p-5 text-sm leading-6 text-relay-muted"><div className="flex items-center gap-2 font-medium text-slate-200"><CheckCircle2 size={16} className="text-relay-mint"/> Connection scope</div><p className="mt-2">Each connection creates a dedicated secure event endpoint. The test verifies that RelayOS accepts the event, not that the external platform&apos;s workflow or downstream business outcome succeeded. Native OAuth and automatic two way synchronization are future upgrades.</p></div>
        <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
      </div></main>
    </WorkspaceShell>
  );
}
