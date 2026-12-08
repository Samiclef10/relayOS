create table if not exists private.endpoint_ingest_limits (
  endpoint_id uuid primary key references public.endpoints(id) on delete cascade,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0)
);
revoke all on table private.endpoint_ingest_limits from public, anon, authenticated;

create or replace function public.ingest_event(
  _public_id text,
  _secret text,
  _event_type text,
  _source text default null,
  _correlation_id text default null,
  _external_event_id text default null,
  _payload jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_endpoint_id uuid;
  v_organization_id uuid;
  v_event_id uuid;
  v_request_count integer;
begin
  if _public_id is null or length(trim(_public_id)) = 0
     or _secret is null or length(_secret) < 32 then
    raise exception 'Invalid endpoint credentials' using errcode = '28000';
  end if;

  if _event_type is null or length(trim(_event_type)) = 0 or length(_event_type) > 120 then
    raise exception 'event_type must be between 1 and 120 characters';
  end if;

  if coalesce(length(_source), 0) > 120
     or coalesce(length(_correlation_id), 0) > 255
     or coalesce(length(_external_event_id), 0) > 255 then
    raise exception 'source, correlation_id and external_event_id exceed their allowed lengths';
  end if;

  if _payload is null or jsonb_typeof(_payload) <> 'object' then
    raise exception 'payload must be a JSON object';
  end if;

  if pg_catalog.pg_column_size(_payload) > 262144 then
    raise exception 'payload exceeds the 256 KB limit';
  end if;

  select e.id, e.organization_id
    into v_endpoint_id, v_organization_id
  from public.endpoints e
  where e.public_id = _public_id
    and e.is_active = true
    and e.secret_hash = pg_catalog.encode(extensions.digest(_secret, 'sha256'), 'hex')
  limit 1;

  if v_endpoint_id is null then
    raise exception 'Invalid endpoint credentials' using errcode = '28000';
  end if;

  insert into private.endpoint_ingest_limits as limits (endpoint_id, window_started_at, request_count)
  values (v_endpoint_id, now(), 1)
  on conflict (endpoint_id) do update
    set window_started_at = case
          when limits.window_started_at <= now() - interval '1 minute' then now()
          else limits.window_started_at
        end,
        request_count = case
          when limits.window_started_at <= now() - interval '1 minute' then 1
          else limits.request_count + 1
        end
  returning request_count into v_request_count;

  if v_request_count > 120 then
    return null;
  end if;

  insert into public.events (
    organization_id, endpoint_id, external_event_id, event_type,
    source, correlation_id, payload, status
  )
  values (
    v_organization_id, v_endpoint_id, nullif(trim(_external_event_id), ''),
    trim(_event_type), nullif(trim(_source), ''),
    nullif(trim(_correlation_id), ''), _payload, 'received'
  )
  on conflict (organization_id, endpoint_id, external_event_id)
    where external_event_id is not null
  do nothing
  returning id into v_event_id;

  if v_event_id is null and _external_event_id is not null then
    select e.id into v_event_id
    from public.events e
    where e.organization_id = v_organization_id
      and e.endpoint_id = v_endpoint_id
      and e.external_event_id = _external_event_id
    limit 1;
  end if;

  update public.endpoints
  set last_received_at = now()
  where id = v_endpoint_id;

  return v_event_id;
end;
$$;

revoke all on function public.ingest_event(text,text,text,text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.ingest_event(text,text,text,text,text,text,jsonb) to anon, authenticated;
