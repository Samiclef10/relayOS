"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Building2, ChevronDown, LoaderCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Workspace = { organization_id: string; organizations: { name: string } | { name: string }[] | null };

export default function WorkspaceSwitcher() {
  const [workspaces,setWorkspaces]=useState<Workspace[]>([]);
  const [activeId,setActiveId]=useState("");
  const [loading,setLoading]=useState(true);
  const [switching,setSwitching]=useState(false);
  const [error,setError]=useState("");
  const router=useRouter();
  const pathname=usePathname();

  useEffect(()=>{
    let alive=true;
    async function load(){
      const supabase=createClient();
      const {data:{user}}=await supabase.auth.getUser();
      if(!user){if(alive)setLoading(false);return;}
      const [{data:rows},{data:selected}] = await Promise.all([
        supabase.from("memberships").select("organization_id,organizations(name)").eq("user_id",user.id).order("created_at",{ascending:true}),
        supabase.rpc("get_active_workspace_id")
      ]);
      if(!alive)return;
      const list=(rows??[]) as Workspace[];
      setWorkspaces(list);
      let current=selected as string|null;
      if(!current&&list.length) {
        current=list[0].organization_id;
        await supabase.rpc("set_active_workspace",{_organization_id:current});
      }
      setActiveId(current??"");
      setLoading(false);
    }
    void load();
    return ()=>{alive=false;};
  },[]);

  async function changeWorkspace(id:string){
    if(!id||id===activeId||switching)return;
    setSwitching(true);setError("");
    const supabase=createClient();
    const {error:changeError}=await supabase.rpc("set_active_workspace",{_organization_id:id});
    if(changeError){setError(changeError.message);setSwitching(false);return;}
    setActiveId(id);
    router.push(pathname==="/access"?"/dashboard":pathname);
    router.refresh();
    window.location.assign(pathname==="/access"?"/dashboard":pathname);
  }

  const active=workspaces.find(w=>w.organization_id===activeId);
  const activeName=active?.organizations ? (Array.isArray(active.organizations)?active.organizations[0]?.name:active.organizations.name) : "Choose workspace";

  return <div className="mt-6">
    <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[.16em] text-relay-muted">Your workspaces</label>
    <div className="relative">
      <Building2 size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-relay-mint"/>
      <select aria-label="Switch workspace" value={activeId} disabled={loading||switching||workspaces.length<2} onChange={e=>changeWorkspace(e.target.value)} className="w-full appearance-none rounded-xl border border-relay-line bg-white/5 py-3 pl-9 pr-9 text-sm text-slate-100 outline-none focus:border-relay-mint disabled:opacity-80">
        {loading?<option>Loading workspaces...</option>:workspaces.map(w=>{
          const name=Array.isArray(w.organizations)?w.organizations[0]?.name:w.organizations?.name;
          return <option key={w.organization_id} value={w.organization_id} className="bg-[#101a2a]">{name??"Workspace"}</option>;
        })}
      </select>
      {switching?<LoaderCircle size={14} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-relay-mint"/>:<ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-relay-muted"/>}
    </div>
    <p className="mt-2 truncate text-xs text-relay-muted">{activeName}</p>
    {error&&<p className="mt-2 text-xs text-red-300">{error}</p>}
    {workspaces.length===1&&<p className="mt-1 text-[11px] text-relay-muted">More workspaces will appear here when you join them.</p>}
  </div>;
}
