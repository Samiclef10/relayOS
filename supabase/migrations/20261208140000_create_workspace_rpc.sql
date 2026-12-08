create or replace function public.create_workspace(_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_base_slug text;
  v_slug text;
  v_org_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if _name is null or char_length(trim(_name)) < 2 or char_length(trim(_name)) > 120 then
    raise exception 'Workspace name must be between 2 and 120 characters';
  end if;

  v_base_slug := trim(both '-' from regexp_replace(lower(trim(_name)), '[^a-z0-9]+', '-', 'g'));
  if v_base_slug = '' then
    v_base_slug := 'workspace';
  end if;

  v_slug := left(v_base_slug, 80) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);

  insert into public.organizations (name, slug, created_by)
  values (trim(_name), v_slug, v_user_id)
  returning id into v_org_id;

  insert into public.memberships (organization_id, user_id, role)
  values (v_org_id, v_user_id, 'owner');

  insert into public.profiles (id, full_name)
  values (v_user_id, nullif(auth.jwt() -> 'user_metadata' ->> 'full_name', ''))
  on conflict (id) do nothing;

  return v_org_id;
end;
$$;

revoke all on function public.create_workspace(text) from public, anon;
grant execute on function public.create_workspace(text) to authenticated;
