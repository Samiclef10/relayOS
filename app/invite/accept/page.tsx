import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AcceptWorkspaceInvitationPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/invite/accept");

  const { data: organizationId, error } = await supabase.rpc("accept_workspace_invitation");
  if (error || !organizationId) {
    redirect("/dashboard?invite=invalid");
  }
  redirect("/dashboard?invite=accepted");
}
