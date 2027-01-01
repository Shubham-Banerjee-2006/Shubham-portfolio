// POST /api/contact -> { ok: true }   Sends the visitor's message to Shubham's inbox through Resend (https://resend.com).
//   RESEND_API_KEY  required
//   CONTACT_TO      optional (defaults to the email in src/data.js). With the default sender, Resend only delivers to the
//                   email address of YOUR Resend account — verify a domain in Resend to send anywhere.
//   CONTACT_FROM    optional, default "Portfolio <onboarding@resend.dev>"
//   RESEND_API_URL  optional override (used by the local test mock)
import { PROFILE } from "../src/data.js";
import { applyCors, clientIp, sendJson, rateLimit } from "./_http.js";

const strip = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const escHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const EMAIL_RE = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/;

export default async function handler(req, res) {
  if (applyCors(req, res)) return;
  if (req.method !== "POST") return sendJson(res, 405, { error: "POST only" });
  const b = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch (e) { return {}; } })() : req.body || {};

  if (b.website) return sendJson(res, 200, { ok: true });            // honeypot: only bots fill it
  if (Number(b.elapsed) < 2500) return sendJson(res, 400, { error: "That was very fast — please wait a moment and send again." });

  const name = strip(b.name, 80), email = strip(b.email, 120), subject = strip(b.subject, 120);
  const message = String(b.message ?? "").replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, 3000);
  if (name.length < 2) return sendJson(res, 400, { error: "Please enter your name.", field: "name" });
  if (!EMAIL_RE.test(email)) return sendJson(res, 400, { error: "Please enter a valid email address.", field: "email" });
  if (subject.length < 3) return sendJson(res, 400, { error: "Please add a short subject.", field: "subject" });
  if (message.length < 10) return sendJson(res, 400, { error: "Write at least 10 characters.", field: "message" });
  if ((message.match(/https?:\/\//gi) || []).length > 3) return sendJson(res, 400, { error: "Too many links in the message.", field: "message" });

  // rate limit only counts well-formed submissions, so typos never burn a visitor's quota
  const ip = clientIp(req);
  if (!(await rateLimit("contact:" + ip, 5, 600))) { res.setHeader("Retry-After", "600"); return sendJson(res, 429, { error: "Too many messages. Please try again in a few minutes." }); }
  if (!process.env.RESEND_API_KEY) return sendJson(res, 503, { error: "The contact service is not configured yet.", code: "not_configured" });
  const to = (process.env.CONTACT_TO || PROFILE.email).toLowerCase();
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
      method: "POST", signal: ctrl.signal,
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>", to: [to], reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `${message}\n\n---\nFrom: ${name} <${email}>\nSubject: ${subject}\nSent from the portfolio contact form`,
        html: `<div style="font:15px/1.6 system-ui,sans-serif;color:#111"><p style="white-space:pre-wrap">${escHtml(message)}</p><hr style="border:0;border-top:1px solid #ddd"><p style="color:#555">From <b>${escHtml(name)}</b> &lt;${escHtml(email)}&gt;<br>Subject: ${escHtml(subject)}</p></div>`,
      }),
    });
    if (!r.ok) { console.error("resend error", r.status, (await r.text().catch(() => "")).slice(0, 400)); return sendJson(res, 502, { error: "The message could not be delivered." }); }
    return sendJson(res, 200, { ok: true });
  } catch (e) {
    console.error("contact error", e && e.message);
    return sendJson(res, 502, { error: "The message could not be delivered." });
  } finally { clearTimeout(timer); }
}
