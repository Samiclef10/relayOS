create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'relayos-workflow-timeouts',
  '* * * * *',
  'select public.expire_workflow_runs();'
);
