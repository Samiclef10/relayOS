create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.has_org_role(_organization_id uuid,_roles public.member_role[] default null)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.memberships m where m.organization_id=_organization_id and m.user_id=(select auth.uid()) and (_roles is null or m.role=any(_roles)));
$$;
create or replace function private.is_org_creator(_organization_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.organizations o where o.id=_organization_id and o.created_by=(select auth.uid()));
$$;
revoke all on function private.has_org_role(uuid,public.member_role[]) from public,anon;
revoke all on function private.is_org_creator(uuid) from public,anon;
grant execute on function private.has_org_role(uuid,public.member_role[]) to authenticated;
grant execute on function private.is_org_creator(uuid) to authenticated;

create policy organizations_select_member on public.organizations for select to authenticated using(private.has_org_role(id));
create policy organizations_update_admin on public.organizations for update to authenticated using(private.has_org_role(id,array['owner','admin']::public.member_role[])) with check(private.has_org_role(id,array['owner','admin']::public.member_role[]));
create policy memberships_select_org_member on public.memberships for select to authenticated using(private.has_org_role(organization_id));
create policy memberships_insert_owner_bootstrap_or_admin on public.memberships for insert to authenticated with check((user_id=(select auth.uid()) and role='owner' and private.is_org_creator(organization_id)) or private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy memberships_update_admin on public.memberships for update to authenticated using(private.has_org_role(organization_id,array['owner','admin']::public.member_role[])) with check(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy memberships_delete_admin on public.memberships for delete to authenticated using(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));

create policy endpoints_select_member on public.endpoints for select to authenticated using(private.has_org_role(organization_id));
create policy endpoints_insert_admin on public.endpoints for insert to authenticated with check(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy endpoints_update_admin on public.endpoints for update to authenticated using(private.has_org_role(organization_id,array['owner','admin']::public.member_role[])) with check(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy endpoints_delete_admin on public.endpoints for delete to authenticated using(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy events_select_member on public.events for select to authenticated using(private.has_org_role(organization_id));
create policy attempts_select_member on public.event_attempts for select to authenticated using(private.has_org_role(organization_id));

create policy workflows_select_member on public.workflows for select to authenticated using(private.has_org_role(organization_id));
create policy workflows_insert_admin on public.workflows for insert to authenticated with check(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy workflows_update_admin on public.workflows for update to authenticated using(private.has_org_role(organization_id,array['owner','admin']::public.member_role[])) with check(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy workflows_delete_admin on public.workflows for delete to authenticated using(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
create policy workflow_runs_select_member on public.workflow_runs for select to authenticated using(private.has_org_role(organization_id));
create policy workflow_steps_select_member on public.workflow_steps for select to authenticated using(private.has_org_role(organization_id));
create policy incidents_select_member on public.incidents for select to authenticated using(private.has_org_role(organization_id));
create policy diagnoses_select_member on public.diagnoses for select to authenticated using(private.has_org_role(organization_id));
create policy alerts_select_member on public.alerts for select to authenticated using(private.has_org_role(organization_id));
create policy audit_logs_select_admin on public.audit_logs for select to authenticated using(private.has_org_role(organization_id,array['owner','admin']::public.member_role[]));
