import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./config";

/**
 * Cookie-free stateless Supabase client strictly for cached public catalog reads.
 * Safe inside `unstable_cache` because it never reads `cookies()`.
 */
export function createPublicSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}
