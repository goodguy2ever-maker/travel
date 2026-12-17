-- Fix 42501 "permission denied for function is_staff" when anon selects published rows
grant usage on schema private to anon, authenticated;
grant execute on function private.is_staff() to anon, authenticated;
