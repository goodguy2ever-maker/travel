import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loadDemoStore } from "@/lib/data/demo-loader";

export async function recordActivity(
  actorId: string,
  actorName: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  if (!isSupabaseConfigured()) {
    (await loadDemoStore()).activityLogs.unshift({
      id: `log-${Date.now()}`,
      actor_id: actorId,
      actor_name: actorName,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
      created_at: new Date().toISOString(),
    });
    return;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return;
  await supabase.from("activity_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });
}
