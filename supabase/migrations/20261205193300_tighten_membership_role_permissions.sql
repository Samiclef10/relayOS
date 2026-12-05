
drop policy if exists memberships_insert_owner_bootstrap_or_admin on public.memberships;
drop policy if exists memberships_update_admin on public.memberships;
drop policy if exists memberships_delete_admin on public.memberships;

create policy memberships_insert_owner_bootstrap_or_admin
on public.memberships for insert to authenticated
with check (
  (user_id = (select auth.uid()) and role = 'owner' and private.is_org_creator(organization_id))
  or private.has_org_role(organization_id, array['owner']::public.member_role[])
  or (
    private.has_org_role(organization_id, array['admin']::public.member_role[])
    and role in ('member','viewer')
  )
);

create policy memberships_update_owner
on public.memberships for update to authenticated
using (private.has_org_role(organization_id, array['owner']::public.member_role[]))
with check (private.has_org_role(organization_id, array['owner']::public.member_role[]));

create policy memberships_delete_owner
on public.memberships for delete to authenticated
using (private.has_org_role(organization_id, array['owner']::public.member_role[]));
