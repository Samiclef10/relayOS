create extension if not exists pgcrypto;

create type public.member_role as enum ('owner','admin','member','viewer');
create type public.event_status as enum ('received','processing','processed','failed','delayed','ignored');
create type public.incident_status as enum ('open','investigating','resolved','dismissed');
create type public.incident_severity as enum ('low','medium','high','critical');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text, avatar_url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 2 and 120),
 slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.memberships (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role public.member_role not null default 'member',
 created_at timestamptz not null default now(), unique(organization_id,user_id)
);
create table public.endpoints (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 name text not null, description text,
 public_id text not null unique default encode(gen_random_bytes(12),'hex'),
 secret_hash text, is_active boolean not null default true,
 last_received_at timestamptz, created_by uuid references auth.users(id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.events (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 endpoint_id uuid references public.endpoints(id) on delete set null,
 external_event_id text, event_type text not null, source text, correlation_id text,
 status public.event_status not null default 'received',
 payload jsonb not null default '{}'::jsonb, payload_redacted boolean not null default false,
 http_status integer, error_message text,
 received_at timestamptz not null default now(), processed_at timestamptz,
 created_at timestamptz not null default now()
);
create unique index events_endpoint_external_id_uidx on public.events(organization_id,endpoint_id,external_event_id) where external_event_id is not null;
create index events_org_received_idx on public.events(organization_id,received_at desc);
create index events_org_status_idx on public.events(organization_id,status,received_at desc);
create index events_correlation_idx on public.events(organization_id,correlation_id) where correlation_id is not null;
create index events_payload_gin_idx on public.events using gin(payload);

create table public.event_attempts (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 event_id uuid not null references public.events(id) on delete cascade,
 attempt_number integer not null check(attempt_number>0),
 status text not null check(status in ('started','succeeded','failed','timed_out')),
 http_status integer, error_message text,
 duration_ms integer check(duration_ms is null or duration_ms>=0),
 started_at timestamptz not null default now(), completed_at timestamptz,
 unique(event_id,attempt_number)
);
create index event_attempts_org_event_idx on public.event_attempts(organization_id,event_id,started_at desc);

create table public.workflows (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 name text not null, description text, is_active boolean not null default true,
 trigger_event_type text not null, correlation_field text not null default 'correlation_id',
 expected_steps jsonb not null default '[]'::jsonb check(jsonb_typeof(expected_steps)='array'),
 completion_sla_seconds integer not null default 300 check(completion_sla_seconds between 1 and 2592000),
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index workflows_org_active_idx on public.workflows(organization_id,is_active);
create table public.workflow_runs (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 workflow_id uuid not null references public.workflows(id) on delete cascade,
 correlation_id text not null,
 status text not null default 'running' check(status in ('running','completed','failed','timed_out')),
 started_at timestamptz not null default now(), deadline_at timestamptz not null,
 completed_at timestamptz, created_at timestamptz not null default now()
);
create index workflow_runs_org_status_idx on public.workflow_runs(organization_id,status,deadline_at);
create table public.workflow_steps (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 workflow_run_id uuid not null references public.workflow_runs(id) on delete cascade,
 step_key text not null, expected_event_type text not null,
 status text not null default 'pending' check(status in ('pending','completed','failed','timed_out')),
 event_id uuid references public.events(id) on delete set null,
 expected_by timestamptz, completed_at timestamptz, created_at timestamptz not null default now(),
 unique(workflow_run_id,step_key)
);
create table public.incidents (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 event_id uuid references public.events(id) on delete set null,
 workflow_run_id uuid references public.workflow_runs(id) on delete set null,
 title text not null, description text,
 severity public.incident_severity not null default 'medium',
 status public.incident_status not null default 'open',
 detected_at timestamptz not null default now(), resolved_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index incidents_org_status_idx on public.incidents(organization_id,status,detected_at desc);
create table public.diagnoses (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 incident_id uuid not null references public.incidents(id) on delete cascade,
 summary text not null, likely_causes jsonb not null default '[]'::jsonb,
 recommended_actions jsonb not null default '[]'::jsonb,
 confidence numeric(4,3) check(confidence is null or confidence between 0 and 1),
 model_name text, created_at timestamptz not null default now()
);
create table public.alerts (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 incident_id uuid references public.incidents(id) on delete cascade,
 channel text not null check(channel in ('email','webhook','in_app')),
 recipient text, status text not null default 'queued' check(status in ('queued','sent','failed','suppressed')),
 error_message text, sent_at timestamptz, created_at timestamptz not null default now()
);
create table public.audit_logs (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 actor_user_id uuid references auth.users(id) on delete set null,
 action text not null, resource_type text not null, resource_id uuid,
 metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index audit_logs_org_created_idx on public.audit_logs(organization_id,created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end; $$;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger organizations_set_updated_at before update on public.organizations for each row execute function public.set_updated_at();
create trigger endpoints_set_updated_at before update on public.endpoints for each row execute function public.set_updated_at();
create trigger workflows_set_updated_at before update on public.workflows for each row execute function public.set_updated_at();
create trigger incidents_set_updated_at before update on public.incidents for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.endpoints enable row level security;
alter table public.events enable row level security;
alter table public.event_attempts enable row level security;
alter table public.workflows enable row level security;
alter table public.workflow_runs enable row level security;
alter table public.workflow_steps enable row level security;
alter table public.incidents enable row level security;
alter table public.diagnoses enable row level security;
alter table public.alerts enable row level security;
alter table public.audit_logs enable row level security;

create policy profiles_select_self on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profiles_insert_self on public.profiles for insert to authenticated with check(id=(select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy organizations_insert_creator on public.organizations for insert to authenticated with check(created_by=(select auth.uid()));
grant select,insert,update on public.profiles to authenticated;
grant select,insert,update on public.organizations to authenticated;
grant select,insert,update,delete on public.memberships to authenticated;
grant select,insert,update,delete on public.endpoints to authenticated;
grant select on public.events,public.event_attempts,public.workflow_runs,public.workflow_steps,public.incidents,public.diagnoses,public.alerts,public.audit_logs to authenticated;
grant select,insert,update,delete on public.workflows to authenticated;
