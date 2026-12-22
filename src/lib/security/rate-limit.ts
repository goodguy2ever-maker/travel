interface BucketEntry {
  timestamps: number[];
}

// ponytail: per-instance Map limiter (capped at 5000 keys); upgrade to Redis/KV if traffic outgrows Supabase RPC fallback
const rateBuckets = new Map<string, BucketEntry>();

export function checkRateLimit(
  key: string,
  limit = 6,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = rateBuckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(key, entry);
    return { allowed: false, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  rateBuckets.set(key, entry);

  // Opportunistic cleanup so map stays bounded
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.timestamps.every((ts) => now - ts >= windowMs)) {
        rateBuckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageUpload(file: { type: string; size: number; name: string }) {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return { valid: false, error: "Unsupported image format. Allowed: JPG, PNG, WebP, AVIF." };
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: "File size must be between 1 byte and 5 MB." };
  }
  return { valid: true as const };
}
