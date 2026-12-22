-- Ensure service_role has full access to all public schema tables and sequences
-- Fixes "permission denied for table users" when server actions / webhooks use SUPABASE_SERVICE_ROLE_KEY

grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
