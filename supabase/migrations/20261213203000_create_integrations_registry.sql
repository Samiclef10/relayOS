create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  endpoint_id uuid references public.endpoints(id) on delete set null,
  provider text not null default 'webhook' check (provider in ('webhook','zapier','make','n8n','gohighlevel','hubspot')),
  name text not null check (char_length(trim(name)) between 2 and 100),
  status text not null default 'active' check (status in ('active','paused','error','pending')),
  config jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index integrations_org_created_idx on public.integrations(organization_id, created_at desc);
create index integrations_endpoint_idx on public.integrations(endpoint_id);
alter table public.integrations enable row level security;
create policy integrations_select_member on public.integrations for select to authenticated using (private.has_org_role(organization_id));
create policy integrations_insert_admin on public.integrations for insert to authenticated with check (private.has_org_role(organization_id, array['owner'::member_role,'admin'::member_role]));
create policy integrations_update_admin on public.integrations for update to authenticated using (private.has_org_role(organization_id, array['owner'::member_role,'admin'::member_role])) with check (private.has_org_role(organization_id, array['owner'::member_role,'admin'::member_role]));
create policy integrations_delete_admin on public.integrations for delete to authenticated using (private.has_org_role(organization_id, array['owner'::member_role,'admin'::member_role]));
grant select, insert, update, delete on public.integrations to authenticated;