create unique index if not exists workflow_runs_one_active_correlation_idx
  on public.workflow_runs (organization_id, workflow_id, correlation_id)
  where status = 'running';

create unique index if not exists incidents_one_per_workflow_run_idx
  on public.incidents (workflow_run_id)
  where workflow_run_id is not null;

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
  v_external_event_id text;
  v_correlation_id text;
  v_workflow record;
  v_run_id uuid;
  v_deadline timestamptz;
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

  v_external_event_id := nullif(trim(_external_event_id), '');
  v_correlation_id := nullif(trim(_correlation_id), '');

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
    v_organization_id, v_endpoint_id, v_external_event_id,
    trim(_event_type), nullif(trim(_source), ''),
    v_correlation_id, _payload, 'received'
  )
  on conflict (organization_id, endpoint_id, external_event_id)
    where external_event_id is not null
  do nothing
  returning id into v_event_id;

  if v_event_id is null and v_external_event_id is not null then
    select e.id into v_event_id
    from public.events e
    where e.organization_id = v_organization_id
      and e.endpoint_id = v_endpoint_id
      and e.external_event_id = v_external_event_id
    limit 1;

    update public.endpoints set last_received_at = now() where id = v_endpoint_id;
    return v_event_id;
  end if;

  update public.endpoints set last_received_at = now() where id = v_endpoint_id;

  if v_correlation_id is not null then
    update public.workflow_steps s
    set status = 'completed', event_id = v_event_id, completed_at = now()
    from public.workflow_runs r
    where r.id = s.workflow_run_id
      and r.organization_id = v_organization_id
      and r.correlation_id = v_correlation_id
      and r.status = 'running'
      and r.deadline_at > now()
      and s.status = 'pending'
      and s.expected_event_type = trim(_event_type);

    update public.workflow_runs r
    set status = 'completed', completed_at = now()
    where r.organization_id = v_organization_id
      and r.correlation_id = v_correlation_id
      and r.status = 'running'
      and not exists (
        select 1 from public.workflow_steps s
        where s.workflow_run_id = r.id and s.status = 'pending'
      );
  end if;

  if v_correlation_id is not null then
    for v_workflow in
      select w.id, w.expected_steps, w.completion_sla_seconds
      from public.workflows w
      where w.organization_id = v_organization_id
        and w.is_active = true
        and w.trigger_event_type = trim(_event_type)
    loop
      v_deadline := now() + (v_workflow.completion_sla_seconds * interval '1 second');
      v_run_id := null;

      insert into public.workflow_runs (
        organization_id, workflow_id, correlation_id, status, deadline_at
      )
      values (
        v_organization_id, v_workflow.id, v_correlation_id, 'running', v_deadline
      )
      on conflict (organization_id, workflow_id, correlation_id)
        where status = 'running'
      do nothing
      returning id into v_run_id;

      if v_run_id is not null then
        insert into public.workflow_steps (
          organization_id, workflow_run_id, step_key,
          expected_event_type, status, expected_by
        )
        select
          v_organization_id,
          v_run_id,
          coalesce(nullif(step.value ->> 'key', ''), 'step-' || step.ordinality::text),
          step.value ->> 'event_type',
          'pending',
          v_deadline
        from pg_catalog.jsonb_array_elements(v_workflow.expected_steps)
          with ordinality as step(value, ordinality)
        where nullif(step.value ->> 'event_type', '') is not null;

        if not exists (
          select 1 from public.workflow_steps s where s.workflow_run_id = v_run_id
        ) then
          update public.workflow_runs
          set status = 'completed', completed_at = now()
          where id = v_run_id;
        end if;
      end if;
    end loop;
  end if;

  return v_event_id;
end;
$$;

revoke all on function public.ingest_event(text,text,text,text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.ingest_event(text,text,text,text,text,text,jsonb) to anon, authenticated;

create or replace function public.expire_workflow_runs()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_incidents_created integer;
begin
  with expired as (
    update public.workflow_runs r
    set status = 'timed_out', completed_at = now()
    where r.status = 'running' and r.deadline_at <= now()
    returning r.id, r.organization_id, r.workflow_id, r.correlation_id
  ),
  timed_out_steps as (
    update public.workflow_steps s
    set status = 'timed_out'
    from expired e
    where s.workflow_run_id = e.id and s.status = 'pending'
    returning s.workflow_run_id
  )
  insert into public.incidents (
    organization_id, workflow_run_id, title, description, severity, status
  )
  select
    e.organization_id,
    e.id,
    'Workflow outcome timed out: ' || w.name,
    'The expected events were not received before the workflow completion deadline. Correlation ID: ' || e.correlation_id,
    'high',
    'open'
  from expired e
  join public.workflows w on w.id = e.workflow_id
  on conflict (workflow_run_id) where workflow_run_id is not null do nothing;

  get diagnostics v_incidents_created = row_count;
  return v_incidents_created;
end;
$$;

revoke all on function public.expire_workflow_runs() from public, anon, authenticated;
