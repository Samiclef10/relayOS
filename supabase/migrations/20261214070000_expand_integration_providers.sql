alter table public.integrations drop constraint if exists integrations_provider_check;
alter table public.integrations add constraint integrations_provider_check check (
  provider in (
    'webhook','zapier','make','n8n','gohighlevel','hubspot',
    'airtable','salesforce','pipedrive','slack','googlesheets',
    'stripe','shopify','calendly','typeform','jotform',
    'mailchimp','activecampaign','klaviyo','wordpress'
  )
);
