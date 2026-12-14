"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import WorkspaceShell from "@/components/workspace-shell";
import AppearanceSettings from "@/components/appearance-settings";
import { createClient } from "@/lib/supabase/client";

export default function AppearancePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  useEffect(() => {
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.replace("/login");
      else setEmail(user.email ?? "");
    });
  }, [router]);

  return (
    <WorkspaceShell active="appearance">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-relay-line px-6 py-5 md:px-10">
        <div><div className="text-sm text-relay-muted">Workspace / Personalization</div><h1 className="mt-1 text-xl font-semibold">Dashboard appearance</h1></div>
        {email ? <span className="hidden rounded-full border border-relay-line px-3 py-1.5 text-xs text-relay-muted sm:inline-flex">{email}</span> : null}
      </header>
      <AppearanceSettings />
    </WorkspaceShell>
  );
}
