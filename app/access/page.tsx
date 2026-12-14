import { redirect } from "next/navigation";
import WorkspaceShell from "@/components/workspace-shell";
import WorkspaceAccessManager from "@/components/workspace-access-manager";
import { createClient } from "@/lib/supabase/server";

type MemberRecord = { id: string; user_id: string; role: string; permissions: Record<string, string[]>; created_at: string };
type InvitationRecord = { id: string; email: string; role: string; created_at: string; expires_at: string };

export default async function WorkspaceAccessPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: activeOrganizationId } = await supabase.rpc("get_active_workspace_id");
  const { data: membership } = await supabase.from("memberships")
    .select("organization_id,role,organizations(name)")
    .eq("user_id", user.id).eq("organization_id", activeOrganizationId).maybeSingle();

  if (!membership?.organization_id) redirect("/onboarding");
  if (!["owner", "admin"].includes(membership.role)) redirect("/dashboard");

  const [membersResult, invitationsResult] = await Promise.all([
    supabase.from("memberships").select("id,user_id,role,permissions,created_at")
      .eq("organization_id", membership.organization_id).order("created_at", { ascending: true }),
    supabase.from("organization_invitations").select("id,email,role,created_at,expires_at")
      .eq("organization_id", membership.organization_id).is("accepted_at", null).is("revoked_at", null)
      .gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }),
  ]);

  return <WorkspaceShell active="access">
    <header className="border-b border-relay-line px-6 py-5 md:px-10">
      <div className="text-sm text-relay-muted">Workspace / Access</div>
      <div className="mt-1 text-xl font-semibold">{(membership.organizations as unknown as {name:string}|null)?.name ?? "Workspace"}</div>
    </header>
    <WorkspaceAccessManager
      organizationId={membership.organization_id}
      currentRole={membership.role}
      currentUserId={user.id}
      initialMembers={(membersResult.data ?? []) as MemberRecord[]}
      initialInvitations={(invitationsResult.data ?? []) as InvitationRecord[]}
    />
  </WorkspaceShell>;
}
