-- Ensure service_role and authenticated staff have proper SQL table privileges
-- Fixes "permission denied for table users" & "permission denied for table crm_integrations"

grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on
  public.crm_deals,
  public.crm_travelers,
  public.crm_integrations
to authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
