/* Shared helpers for the serverless handlers (files starting with "_" are not routed by Vercel). */
export function applyCors(req, res) {
  const allowed = (process.env.ALLOWED_ORIGIN || "").split(",").map((s) => s.trim()).filter(Boolean);
  const origin = req.headers.origin;
  if (origin && allowed.length && (allowed.includes("*") || allowed.includes(origin))) {
    res.setHeader("Access-Control-Allow-Origin", allowed.includes("*") ? "*" : origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return true; }
  return false;
}
export const clientIp = (req) => String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || req.socket?.remoteAddress || "anon").split(",")[0].trim();
export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

/* Rate limiting. Uses Upstash Redis (REST) when UPSTASH_REDIS_REST_URL/TOKEN are set — shared across all serverless
   instances — and falls back to a per-instance in-memory sliding window otherwise. */
const mem = new Map();
export async function rateLimit(key, limit, windowSec) {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const bucket = `rl:${key}:${Math.floor(Date.now() / 1000 / windowSec)}`;
      const r = await fetch(`${url}/pipeline`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify([["INCR", bucket], ["EXPIRE", bucket, windowSec]]) });
      const j = await r.json(); const n = Number(j?.[0]?.result);
      if (Number.isFinite(n)) return n <= limit;
    } catch (e) { /* fall through to memory */ }
  }
  const now = Date.now(), arr = (mem.get(key) || []).filter((t) => now - t < windowSec * 1000);
  if (arr.length >= limit) { mem.set(key, arr); return false; }
  arr.push(now); mem.set(key, arr);
  if (mem.size > 5000) for (const [k, v] of mem) if (!v.length || now - v[v.length - 1] > 3600e3) mem.delete(k);
  return true;
}
