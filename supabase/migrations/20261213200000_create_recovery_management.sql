create table if not exists public.recoveries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  incident_id uuid references public.incidents(id) on delete set null,
  workflow_run_id uuid references public.workflow_runs(id) on delete set null,
  title text not null check (char_length(trim(title)) between 3 and 160),
  description text,
  action_type text not null default 'manual' check (action_type in ('manual')),
  status text not null default 'planned' check (status in ('planned','in_progress','verified','failed','cancelled')),
  resolution_notes text,
  created_by uuid references auth.users(id) on delete set null,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists recoveries_org_status_created_idx on public.recoveries (organization_id, status, created_at desc);
create index if not exists recoveries_incident_idx on public.recoveries (incident_id) where incident_id is not null;
alter table public.recoveries enable row level security;
create policy recoveries_select_member on public.recoveries for select to authenticated using (private.has_org_role(organization_id));
create policy recoveries_insert_admin on public.recoveries for insert to authenticated with check (private.has_org_role(organization_id, array['owner'::member_role,'admin'::member_role]));
create policy recoveries_update_admin on public.recoveries for update to authenticated using (private.has_org_role(organization_id, array['owner'::member_role,'admin'::member_role])) with check (private.has_org_role(organization_id, array['owner'::member_role,'admin'::member_role]));
grant select, insert, update on public.recoveries to authenticated;
