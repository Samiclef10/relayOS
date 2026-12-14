"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Role = "admin" | "manager" | "member" | "viewer";
type PermissionMap = Record<string, string[]>;
type Member = { id: string; user_id: string; role: string; permissions: PermissionMap; created_at: string };
type Invitation = { id: string; email: string; role: string; created_at: string; expires_at: string };
const modules = [["overview","Overview"],["events","Events"],["endpoints","Endpoints"],["workflows","Workflow monitors"],["incidents","Incidents"],["investigations","Investigations"],["recoveries","Recoveries"],["integrations","Integrations"],["settings","Settings"],["members","Workspace access"]] as const;
const actions = ["view","create","edit","delete"];

export default function WorkspaceAccessManager({ organizationId, currentRole, currentUserId, initialMembers, initialInvitations }: {
  organizationId: string; currentRole: string; currentUserId: string; initialMembers: Member[]; initialInvitations: Invitation[];
}) {
  const [members,setMembers] = useState(initialMembers);
  const [invitations,setInvitations] = useState(initialInvitations);
  const [email,setEmail] = useState("");
  const [role,setRole] = useState<Role>("member");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  const [editing,setEditing] = useState<string|null>(null);
  const [draft,setDraft] = useState<PermissionMap>({});
  const supabase = useMemo(() => createClient(), []);
  const isOwner = currentRole === "owner";

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    const {data,error: invokeError} = await supabase.functions.invoke("invite-workspace-member",{body:{organizationId,email:email.trim().toLowerCase(),role}});
    if (invokeError || data?.error) setError(data?.error ?? invokeError?.message ?? "Invitation failed.");
    else {
      setNotice("Invitation email sent. It expires in seven days."); setEmail("");
      const {data: rows} = await supabase.from("organization_invitations").select("id,email,role,created_at,expires_at").eq("organization_id",organizationId).is("accepted_at",null).is("revoked_at",null).order("created_at",{ascending:false});
      setInvitations((rows ?? []) as Invitation[]);
    }
    setBusy(false);
  }

  async function changeRole(member: Member,nextRole: Role) {
    setError(""); setNotice("");
    const {error: updateError} = await supabase.from("memberships").update({role:nextRole,permissions:{}}).eq("id",member.id);
    if(updateError) setError(updateError.message);
    else {setMembers(rows=>rows.map(row=>row.id===member.id?{...row,role:nextRole,permissions:{}}:row));setNotice("Member role updated.");}
  }

  function editPermissions(member: Member) {
    const value: PermissionMap = {};
    modules.forEach(([key])=>{value[key]=[...(member.permissions?.[key]??[])];});
    setDraft(value);setEditing(member.id);setError("");setNotice("");
  }
  function toggle(module: string,action: string) {
    setDraft(current=>{const currentActions=current[module]??[];return {...current,[module]:currentActions.includes(action)?currentActions.filter(item=>item!==action):[...currentActions,action]};});
  }
  async function savePermissions(member: Member) {
    setBusy(true);setError("");setNotice("");
    const {error: updateError}=await supabase.from("memberships").update({permissions:draft}).eq("id",member.id);
    if(updateError) setError(updateError.message);
    else {setMembers(rows=>rows.map(row=>row.id===member.id?{...row,permissions:draft}:row));setEditing(null);setNotice("Custom permissions saved.");}
    setBusy(false);
  }
  async function removeMember(member: Member) {
    if(!window.confirm("Remove this person from the workspace? They will lose access immediately.")) return;
    setBusy(true);setError("");setNotice("");
    const {error: removeError}=await supabase.from("memberships").delete().eq("id",member.id);
    if(removeError) setError(removeError.message);
    else {setMembers(rows=>rows.filter(row=>row.id!==member.id));setNotice("Workspace access removed.");}
    setBusy(false);
  }
  async function revoke(invitation: Invitation) {
    setBusy(true);setError("");setNotice("");
    const {error: revokeError}=await supabase.from("organization_invitations").update({revoked_at:new Date().toISOString()}).eq("id",invitation.id);
    if(revokeError) setError(revokeError.message);
    else {setInvitations(rows=>rows.filter(row=>row.id!==invitation.id));setNotice("Invitation revoked.");}
    setBusy(false);
  }

  return <div className="mx-auto max-w-6xl px-6 py-8 md:px-10">
    <div className="max-w-3xl"><div className="text-sm font-medium text-relay-mint">WORKSPACE ADMINISTRATION</div><h1 className="mt-2 text-3xl font-semibold">Workspace access</h1><p className="mt-2 text-sm leading-6 text-relay-muted">Invite people, assign roles and decide exactly which parts of RelayOS they can use.</p></div>
    {error&&<p role="alert" className="mt-6 rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
    {notice&&<p role="status" className="mt-6 rounded-xl border border-emerald-900 bg-emerald-950/30 p-3 text-sm text-emerald-200">{notice}</p>}
    <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6">
      <h2 className="font-semibold">Invite a team member</h2><p className="mt-1 text-sm text-relay-muted">They will receive an email invitation and sign in with a secure magic link.</p>
      <form onSubmit={invite} className="mt-5 grid gap-3 md:grid-cols-[1fr_190px_auto]">
        <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@company.com" className="min-w-0 rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm outline-none focus:border-relay-mint"/>
        <select value={role} onChange={e=>setRole(e.target.value as Role)} className="rounded-xl border border-relay-line bg-[#0c1421] px-4 py-3 text-sm">
          {isOwner&&<><option value="admin">Admin</option><option value="manager">Manager</option></>}<option value="member">Member</option><option value="viewer">Viewer</option>
        </select>
        <button disabled={busy||!email.trim()} className="rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink disabled:opacity-50">{busy?"Sending...":"Send invitation"}</button>
      </form>
      <div className="mt-4 grid gap-3 text-xs text-relay-muted md:grid-cols-3"><p><strong className="text-slate-200">Admin</strong><br/>Workspace administration and settings.</p><p><strong className="text-slate-200">Manager</strong><br/>Workflow, incident and recovery operations.</p><p><strong className="text-slate-200">Member or Viewer</strong><br/>Standard or read only access.</p></div>
    </section>
    <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6">
      <div className="flex items-center justify-between"><h2 className="font-semibold">Workspace members</h2><span className="text-xs text-relay-muted">{members.length} people</span></div>
      <div className="mt-5 space-y-3">{members.map(member=>{
        const self=member.user_id===currentUserId;const canManage=isOwner&&!self&&member.role!=="owner";
        return <div key={member.id} className="rounded-xl border border-relay-line p-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-medium">{member.role==="owner"?"Workspace owner":"Member "+member.user_id.slice(0,8)}{self?" (you)":""}</div><div className="mt-1 text-xs text-relay-muted">Joined {new Date(member.created_at).toLocaleDateString()}</div></div>
            <div className="flex flex-wrap items-center gap-2">{canManage?<select value={member.role} onChange={e=>changeRole(member,e.target.value as Role)} disabled={busy} className="rounded-lg border border-relay-line bg-[#0c1421] px-3 py-2 text-xs"><option value="admin">Admin</option><option value="manager">Manager</option><option value="member">Member</option><option value="viewer">Viewer</option></select>:<span className="rounded-full border border-relay-line px-3 py-2 text-xs capitalize text-relay-muted">{member.role}</span>}
            {canManage&&<button onClick={()=>editing===member.id?setEditing(null):editPermissions(member)} className="rounded-lg border border-relay-line px-3 py-2 text-xs">{editing===member.id?"Close permissions":"Custom permissions"}</button>}
            {canManage&&<button onClick={()=>removeMember(member)} disabled={busy} className="rounded-lg border border-red-900 px-3 py-2 text-xs text-red-300">Remove</button>}</div>
          </div>
          {editing===member.id&&<div className="mt-5 border-t border-relay-line pt-4"><p className="mb-3 text-xs text-relay-muted">These custom permissions override the role defaults.</p>
            <div className="space-y-3">{modules.map(([module,label])=><div key={module} className="grid grid-cols-[1fr_repeat(4,auto)] items-center gap-3 border-b border-relay-line/60 pb-3"><span className="text-sm">{label}</span>{actions.map(action=><label key={action} className="flex items-center gap-1 text-xs capitalize text-relay-muted"><input type="checkbox" checked={(draft[module]??[]).includes(action)} onChange={()=>toggle(module,action)}/>{action}</label>)}</div>)}</div>
            <div className="mt-4 flex justify-end"><button disabled={busy} onClick={()=>savePermissions(member)} className="rounded-lg bg-relay-mint px-4 py-2 text-xs font-semibold text-relay-ink">{busy?"Saving...":"Save permissions"}</button></div>
          </div>}
        </div>;
      })}{!members.length&&<p className="py-8 text-center text-sm text-relay-muted">No members found.</p>}</div>
    </section>
    <section className="mt-8 rounded-2xl border border-relay-line bg-relay-panel p-6">
      <div className="flex items-center justify-between"><h2 className="font-semibold">Pending invitations</h2><span className="text-xs text-relay-muted">{invitations.length} pending</span></div>
      <div className="mt-5 space-y-3">{invitations.map(invitation=><div key={invitation.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-relay-line p-4"><div><div className="text-sm font-medium">{invitation.email}</div><div className="mt-1 text-xs capitalize text-relay-muted">{invitation.role} · Expires {new Date(invitation.expires_at).toLocaleDateString()}</div></div><button disabled={busy} onClick={()=>revoke(invitation)} className="rounded-lg border border-red-900 px-3 py-2 text-xs text-red-300">Revoke</button></div>)}{!invitations.length&&<p className="py-8 text-center text-sm text-relay-muted">No pending invitations.</p>}</div>
    </section>
    <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
  </div>;
}
