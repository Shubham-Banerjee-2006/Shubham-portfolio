// Standalone Node server: serves the built site (dist/) and the same /api handlers Vercel runs.
// Use it for local API development (`npm run api`, with `vite` proxying /api) and to deploy the backend on
// Render / Railway / Fly / any VPS. Set ALLOWED_ORIGIN to your frontend origin if the frontend is hosted elsewhere.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import chat from "./api/chat.js";
import contact from "./api/contact.js";

const root = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(root, "dist");
const routes = { "/api/chat": chat, "/api/contact": contact, "/api/health": (req, res) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ ok: true, ai: !!(process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY), email: !!process.env.RESEND_API_KEY })); } };
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain" };

async function readBody(req) {
  const chunks = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > 200_000) throw new Error("too large"); chunks.push(c); }
  const raw = Buffer.concat(chunks).toString("utf8");
  try { return raw ? JSON.parse(raw) : {}; } catch (e) { return {}; }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const handler = routes[url.pathname];
  if (handler) {
    try { if (req.method === "POST") req.body = await readBody(req); await handler(req, res); }
    catch (e) { console.error(e); if (!res.headersSent) { res.statusCode = 500; res.setHeader("content-type", "application/json"); } if (!res.writableEnded) res.end(JSON.stringify({ error: "Server error" })); }
    return;
  }
  if (!fs.existsSync(dist)) { res.statusCode = 404; return res.end("Run `npm run build` first, or use `npm run dev` for the frontend."); }
  let file = path.join(dist, decodeURIComponent(url.pathname));
  if (!file.startsWith(dist)) { res.statusCode = 403; return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) file = path.join(dist, "index.html");
  res.setHeader("content-type", types[path.extname(file)] || "application/octet-stream");
  if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader("cache-control", "public, max-age=31536000, immutable");
  fs.createReadStream(file).pipe(res);
});
const port = process.env.PORT || 8787;
server.listen(port, () => console.log(`API + static server on http://localhost:${port}  (AI: ${process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY ? "configured" : "no key"}, email: ${process.env.RESEND_API_KEY ? "configured" : "no key"})`));
