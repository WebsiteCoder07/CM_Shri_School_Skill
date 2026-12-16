// Best-effort in-memory rate limiting for server routes (resets on cold start).
// Defence in depth on top of Supabase Auth's own limits and RLS.
const hits = new Map<string, { n: number; t: number }>();

export function rateLimit(req: Request, bucket: string, limit = 10, windowMs = 10 * 60_000): boolean {
  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown").split(",")[0].trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const cur = hits.get(key);
  if (!cur || now - cur.t > windowMs) {
    hits.set(key, { n: 1, t: now });
    if (hits.size > 5000) hits.clear();
    return true;
  }
  cur.n += 1;
  return cur.n <= limit;
}
