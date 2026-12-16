import { createClient } from "@supabase/supabase-js";
import { isServiceRoleConfigured } from "./config";

/**
 * Server-only privileged Supabase client. Never import into client components.
 */
export function createAdminSupabaseClient() {
  if (!isServiceRoleConfigured()) {
    return null;
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
