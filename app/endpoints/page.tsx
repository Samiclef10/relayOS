"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, CheckCircle2, Copy, LoaderCircle, Plus, RadioTower, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Endpoint = {
  id: string;
  name: string;
  public_id: string;
  is_active: boolean;
  last_received_at: string | null;
  created_at: string;
};

export default function EndpointsPage() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [newSecret, setNewSecret] = useState("");
  const [newPublicId, setNewPublicId] = useState("");
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState("");
  const [testError, setTestError] = useState("");

  const loadEndpoints = useCallback(async () => {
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
    const { data, error: endpointError } = await supabase
      .from("endpoints")
      .select("id,name,public_id,is_active,last_received_at,created_at")
      .eq("organization_id", membership.organization_id)
      .order("created_at", { ascending: false });
    if (endpointError) setError(endpointError.message);
    else setEndpoints((data ?? []) as Endpoint[]);
    setLoading(false);
  }, []);

  useEffect(() => { setOrigin(window.location.origin); loadEndpoints(); }, [loadEndpoints]);

  async function createEndpoint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId) return;
    setCreating(true);
    setError("");
    const supabase = createClient();
    const randomBytes = new Uint8Array(32);
    window.crypto.getRandomValues(randomBytes);
    const secret = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
    const secretHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error: createError } = await supabase
      .from("endpoints")
      .insert({
        organization_id: organizationId,
        created_by: user?.id,
        name: name.trim(),
        secret_hash: secretHash,
      })
      .select("id,name,public_id,is_active,last_received_at,created_at")
      .single();

    if (createError) {
      setError(createError.message);
      setCreating(false);
      return;
    }
    setNewSecret(secret);
    setNewPublicId(data.public_id);
    setName("");
    await loadEndpoints();
    setCreating(false);
  }

  const example = [
    `curl -X POST "${origin}/api/v1/events"`,
    `  -H "Content-Type: application/json"`,
    `  -H "x-relayos-endpoint: ${newPublicId}"`,
    `  -H "Authorization: Bearer ${newSecret}"`,
    `  -d '{"event_type":"lead.created","source":"website","correlation_id":"lead-123","payload":{"email":"customer@example.com"}}'`,
  ].join(" \\\n");

  async function copyExample() {
    await navigator.clipboard.writeText(example);
    setCopied(true);
  }

  async function sendTestEvent() {
    if (!newPublicId || !newSecret || testing) return;
    setTesting(true);
    setTestResult("");
    setTestError("");
    try {
      const response = await fetch(`${origin}/api/v1/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-relayos-endpoint": newPublicId,
          Authorization: `Bearer ${newSecret}`,
        },
        body: JSON.stringify({
          event_type: "relayos.test",
          source: "relayos.dashboard",
          correlation_id: `dashboard-test-${crypto.randomUUID()}`,
          payload: { message: "Test event sent from the RelayOS dashboard", test: true },
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.accepted) {
        setTestError(result.error || `Test event failed with HTTP ${response.status}.`);
      } else {
        setTestResult(`Test event accepted. Event ID: ${result.event_id}`);
        await loadEndpoints();
      }
    } catch {
      setTestError("Could not reach RelayOS. Check your connection and try again.");
    } finally {
      setTesting(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-relay-muted hover:text-relay-mint"><ArrowLeft size={16} /> Back to workspace</Link>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div><div className="text-sm font-medium text-relay-mint">EVENT SOURCES</div><h1 className="mt-2 text-3xl font-semibold">Endpoints</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-relay-muted">Create secure destinations for your apps and automations to send events into RelayOS.</p></div>
          <div className="flex items-center gap-2 rounded-full border border-relay-line px-3 py-2 text-xs text-relay-muted"><RadioTower size={15} className="text-relay-mint" /> Event intake</div>
        </div>

        <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6">
          <div className="flex items-center gap-2"><Plus size={18} className="text-relay-mint" /><h2 className="font-semibold">Create an endpoint</h2></div>
          <form onSubmit={createEndpoint} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Website lead capture" className="min-w-0 flex-1 rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint" />
            <button disabled={creating || !organizationId || name.trim().length < 2} className="inline-flex items-center justify-center gap-2 rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink disabled:opacity-50">{creating ? <LoaderCircle size={16} className="animate-spin" /> : <Plus size={16} />} Create endpoint</button>
          </form>
          {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
        </section>

        {newSecret && <section className="mt-6 rounded-2xl border border-amber-700/50 bg-amber-950/20 p-6">
          <h2 className="font-semibold text-amber-200">Save this endpoint secret now</h2>
          <p className="mt-2 text-sm leading-6 text-amber-100/70">This secret is shown only once. RelayOS stores its hash, not the original value. Save it securely before leaving this page. The test button below uses it now to send a real test event.</p>
          <div className="mt-4 break-all rounded-xl border border-amber-800/50 bg-[#0c1421] p-4 font-mono text-xs text-amber-100">{newSecret}</div>
          <button onClick={copyExample} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-200 px-4 py-2.5 text-sm font-semibold text-amber-950"><Copy size={15} /> {copied ? "Example copied" : "Copy integration example"}</button>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={sendTestEvent} disabled={testing} className="inline-flex items-center gap-2 rounded-lg bg-relay-mint px-4 py-2.5 text-sm font-semibold text-relay-ink disabled:opacity-60">{testing ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />} {testing ? "Sending test event..." : "Send test event"}</button>
            <Link href="/events" className="text-sm text-relay-mint hover:underline">View received events</Link>
          </div>
          {testResult && <p role="status" className="mt-3 flex items-center gap-2 text-sm text-emerald-300"><CheckCircle2 size={16} /> {testResult}</p>}
          {testError && <p role="alert" className="mt-3 text-sm text-red-300">{testError}</p>}
          <pre className="mt-4 overflow-x-auto rounded-xl bg-[#0c1421] p-4 text-xs leading-6 text-slate-300">{example}</pre>
        </section>}

        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2"><Activity size={18} className="text-relay-mint" /><h2 className="font-semibold">Your endpoints</h2><span className="text-xs text-relay-muted">({endpoints.length})</span></div>
          {loading ? <div className="flex items-center gap-2 py-10 text-sm text-relay-muted"><LoaderCircle size={17} className="animate-spin" /> Loading endpoints...</div> : endpoints.length === 0 ? <div className="rounded-2xl border border-dashed border-relay-line p-10 text-center"><RadioTower size={26} className="mx-auto text-relay-muted" /><p className="mt-3 text-sm font-medium">No endpoints yet</p><p className="mt-1 text-sm text-relay-muted">Create your first endpoint above to start receiving events.</p></div> : <div className="space-y-3">{endpoints.map((endpoint) => <article key={endpoint.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-relay-line bg-relay-panel p-5"><div><div className="font-medium">{endpoint.name}</div><div className="mt-1 font-mono text-xs text-relay-muted">{endpoint.public_id}</div><div className="mt-2 text-xs text-relay-muted">{endpoint.last_received_at ? `Last event ${new Date(endpoint.last_received_at).toLocaleString()}` : "No events received yet"}</div></div><span className={endpoint.is_active ? "rounded-full bg-emerald-950 px-3 py-1 text-xs text-emerald-300" : "rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400"}>{endpoint.is_active ? "Active" : "Paused"}</span></article>)}</div>}
        </section>
        <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
      </div>
    </main>
  );
}
