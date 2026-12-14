"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Building2, Check, ChevronDown, LoaderCircle, Plus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Workspace = {
  organization_id: string;
  organizations: { name: string } | { name: string }[] | null;
};

function workspaceName(workspace: Workspace) {
  const organization = Array.isArray(workspace.organizations)
    ? workspace.organizations[0]
    : workspace.organizations;
  return organization?.name ?? "Workspace";
}

export default function WorkspaceSwitcher() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeId, setActiveId] = useState("");
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const pathname = usePathname();

  async function loadWorkspaces() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const [{ data: rows, error: rowsError }, { data: selected }] = await Promise.all([
      supabase.from("memberships").select("organization_id,organizations(name)")
        .eq("user_id", user.id).order("created_at", { ascending: true }),
      supabase.rpc("get_active_workspace_id"),
    ]);

    if (rowsError) {
      setError(rowsError.message);
      setLoading(false);
      return;
    }

    const list = (rows ?? []) as Workspace[];
    setWorkspaces(list);
    let current = selected as string | null;
    if (!current && list.length) {
      current = list[0].organization_id;
      await supabase.rpc("set_active_workspace", { _organization_id: current });
    }
    setActiveId(current ?? "");
    setLoading(false);
  }

  useEffect(() => {
    void loadWorkspaces();
  }, []);

  async function changeWorkspace(id: string) {
    if (!id || id === activeId || switching) {
      setOpen(false);
      return;
    }
    setSwitching(true);
    setError("");
    const supabase = createClient();
    const { error: changeError } = await supabase.rpc("set_active_workspace", {
      _organization_id: id,
    });
    if (changeError) {
      setError(changeError.message);
      setSwitching(false);
      return;
    }
    setActiveId(id);
    setOpen(false);
    window.location.assign(pathname === "/access" ? "/dashboard" : pathname);
  }

  async function createWorkspace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newWorkspaceName.trim();
    if (name.length < 2 || saving) return;

    setSaving(true);
    setError("");
    const supabase = createClient();
    const { data: organizationId, error: createError } = await supabase.rpc(
      "create_workspace",
      { _name: name },
    );

    if (createError || !organizationId) {
      setError(createError?.message ?? "Workspace could not be created. Please try again.");
      setSaving(false);
      return;
    }

    const { error: switchError } = await supabase.rpc("set_active_workspace", {
      _organization_id: organizationId,
    });
    if (switchError) {
      setError(switchError.message);
      setSaving(false);
      return;
    }

    setActiveId(organizationId as string);
    setNewWorkspaceName("");
    setSaving(false);
    setCreating(false);
    setOpen(false);
    window.location.assign("/dashboard");
  }

  const active = workspaces.find((workspace) => workspace.organization_id === activeId);
  const activeName = active ? workspaceName(active) : loading ? "Loading workspaces..." : "Choose workspace";

  return (
    <div className="relative mt-6">
      <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[.16em] text-relay-muted">
        Your workspaces
      </label>

      <button
        type="button"
        aria-label="Open workspace switcher"
        aria-expanded={open}
        aria-haspopup="dialog"
        disabled={loading || switching}
        onClick={() => { setOpen((value) => !value); setError(""); }}
        className="flex w-full items-center gap-3 rounded-xl border border-relay-line bg-white/5 px-3 py-3 text-left text-sm text-slate-100 outline-none transition hover:border-relay-mint focus:border-relay-mint disabled:opacity-70"
      >
        <Building2 size={18} className="shrink-0 text-relay-mint" />
        <span className="min-w-0 flex-1 truncate font-medium">{activeName}</span>
        {switching ? <LoaderCircle size={16} className="shrink-0 animate-spin text-relay-mint" /> :
          <ChevronDown size={16} className={`shrink-0 text-relay-muted transition-transform ${open ? "rotate-180" : ""}`} />}
      </button>

      {open && (
        <div role="dialog" aria-label="Choose a workspace"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-relay-line bg-[#101a2a] shadow-2xl">
          <div className="flex items-center justify-between border-b border-relay-line px-3 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-relay-muted">Switch workspace</span>
            <button type="button" aria-label="Close workspace switcher" onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-relay-muted hover:bg-white/10 hover:text-white"><X size={15} /></button>
          </div>

          <div className="max-h-56 overflow-y-auto p-2">
            {workspaces.length === 0 ? <p className="px-3 py-4 text-sm text-relay-muted">You do not belong to any workspace yet.</p> :
              workspaces.map((workspace) => {
                const selected = workspace.organization_id === activeId;
                return <button key={workspace.organization_id} type="button" disabled={switching}
                  onClick={() => void changeWorkspace(workspace.organization_id)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-slate-200 transition hover:bg-white/10 disabled:opacity-60">
                  <Building2 size={16} className={selected ? "text-relay-mint" : "text-relay-muted"} />
                  <span className="min-w-0 flex-1 truncate">{workspaceName(workspace)}</span>
                  {selected && <Check size={16} className="text-relay-mint" />}
                </button>;
              })}
          </div>

          <div className="border-t border-relay-line p-3">
            {!creating ? <button type="button" onClick={() => { setCreating(true); setError(""); }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-medium text-relay-mint transition hover:bg-white/5">
              <Plus size={17} /> Create a new workspace
            </button> : <form onSubmit={createWorkspace} className="space-y-2">
              <label htmlFor="new-workspace-name" className="block text-xs font-medium text-slate-300">New workspace name</label>
              <input id="new-workspace-name" autoFocus required minLength={2} maxLength={120}
                value={newWorkspaceName} onChange={(event) => setNewWorkspaceName(event.target.value)}
                placeholder="e.g. Acme Operations"
                className="w-full rounded-lg border border-relay-line bg-[#0b1220] px-3 py-2.5 text-sm text-white outline-none focus:border-relay-mint" />
              <div className="flex gap-2">
                <button type="button" disabled={saving} onClick={() => { setCreating(false); setNewWorkspaceName(""); }}
                  className="flex-1 rounded-lg border border-relay-line px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5">Cancel</button>
                <button type="submit" disabled={newWorkspaceName.trim().length < 2 || saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-relay-mint px-3 py-2.5 text-sm font-semibold text-relay-ink disabled:opacity-50">
                  {saving ? <><LoaderCircle size={15} className="animate-spin" /> Creating</> : "Create"}
                </button>
              </div>
            </form>}
          </div>

          {error && <p role="alert" className="border-t border-red-900/50 px-3 py-2 text-xs text-red-300">{error}</p>}
        </div>
      )}
      <p className="mt-2 truncate text-xs text-relay-muted">{activeName}</p>
    </div>
  );
}
