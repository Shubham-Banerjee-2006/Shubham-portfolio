// End-to-end API test with mocked upstreams (no keys, no network): `npm run test:api`
// Spins up fake Anthropic (SSE) and Resend servers, starts server.js pointed at them, then exercises /api/chat and /api/contact.
import http from "node:http";
import { spawn } from "node:child_process";

let sentEmails = [], lastChatBody = null;
const mock = http.createServer(async (req, res) => {
  let b = ""; for await (const c of req) b += c; const j = b ? JSON.parse(b) : {};
  if (req.url === "/anthropic") {
    lastChatBody = { ...j, key: req.headers["x-api-key"] };
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    const parts = ["Hello", " from", " the **mock**", ".\n\n```python\nprint('hi')\n```"];
    for (const t of parts) { res.write(`event: content_block_delta\ndata: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: t } })}\n\n`); await new Promise((r) => setTimeout(r, 20)); }
    res.write(`data: ${JSON.stringify({ type: "message_stop" })}\n\n`); return res.end();
  }
  if (req.url === "/resend") { sentEmails.push({ auth: req.headers.authorization, ...j }); res.setHeader("content-type", "application/json"); return res.end(JSON.stringify({ id: "mock" })); }
  res.statusCode = 404; res.end();
});
await new Promise((r) => mock.listen(9911, r));

const env = { ...process.env, PORT: "8799", ANTHROPIC_API_KEY: "test-key", ANTHROPIC_API_URL: "http://localhost:9911/anthropic", RESEND_API_KEY: "re_test", RESEND_API_URL: "http://localhost:9911/resend", CONTACT_TO: "Owner@Example.com" };
const srv = spawn("node", ["server.js"], { env, stdio: "inherit" });
await new Promise((r) => setTimeout(r, 1200));

let fail = 0;
process.on("uncaughtException", (e) => { console.error(e); srv.kill(); process.exit(1); });
setTimeout(() => { console.error("timeout"); srv.kill(); process.exit(1); }, 60000).unref();
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const post = (path, body) => fetch("http://localhost:8799" + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// ── chat: streaming, context, modes ──
let r = await post("/api/chat", { mode: "general", messages: [{ role: "user", content: "hi" }, { role: "assistant", content: "hello" }, { role: "user", content: "write python" }] });
const txt = await r.text();
ok(r.status === 200 && r.headers.get("content-type").includes("event-stream"), "chat streams text/event-stream");
const deltas = [...txt.matchAll(/data: (\{.*?\})\n/g)].map((m) => JSON.parse(m[1]).t).join("");
ok(deltas.startsWith("Hello from the **mock**") && txt.includes("[DONE]"), "chat forwards deltas and terminates with [DONE]");
ok(lastChatBody.stream === true && lastChatBody.key === "test-key" && lastChatBody.messages.length === 3, "upstream gets key server-side, stream:true and full conversation context");
ok(lastChatBody.system.includes("MODE: GENERAL AI") && lastChatBody.system.includes("aec.cse.2024shubhambanerjee@gmail.com") && lastChatBody.system.includes("COSMOS"), "system prompt = mode + portfolio knowledge base");
r = await post("/api/chat", { mode: "portfolio", messages: [{ role: "user", content: "projects?" }] }); await r.text();
ok(lastChatBody.system.includes("MODE: ABOUT SHUBHAM"), "portfolio mode selected");
r = await post("/api/chat", { messages: [] }); ok(r.status === 400, "chat rejects empty conversation");
r = await post("/api/chat", { messages: [{ role: "assistant", content: "x" }] }); ok(r.status === 400, "chat rejects conversation not ending in a user turn");
// rate limit: 20/min
let limited = false; for (let i = 0; i < 25; i++) { const x = await post("/api/chat", { messages: [{ role: "user", content: "x" }] }); await x.text(); if (x.status === 429) { limited = true; break; } }
ok(limited, "chat rate limit returns 429");

// ── contact ──
const good = { name: "Asha Rao", email: "asha@company.com", subject: "Internship", message: "Hello Shubham, we would love to talk about an internship.", website: "", elapsed: 9000 };
r = await post("/api/contact", { ...good, name: "A" }); ok(r.status === 400, "contact validates name");
r = await post("/api/contact", { ...good, email: "nope" }); ok(r.status === 400, "contact validates email");
r = await post("/api/contact", { ...good, subject: "" }); ok(r.status === 400, "contact validates subject");
r = await post("/api/contact", { ...good, message: "short" }); ok(r.status === 400, "contact validates message");
r = await post("/api/contact", { ...good, elapsed: 300 }); ok(r.status === 400, "contact rejects instant (bot-speed) submissions");
r = await post("/api/contact", { ...good, website: "http://spam" }); ok(r.status === 200 && sentEmails.length === 0, "honeypot is silently dropped, nothing sent");
r = await post("/api/contact", { ...good, name: "Asha\r\nBcc: evil@x.com" }); const j2 = await r.json();
ok(r.status === 200 && j2.ok === true && sentEmails.length === 1, "valid message is delivered through Resend");
const m = sentEmails[0];
ok(m.to[0] === "owner@example.com" && m.reply_to === "asha@company.com" && m.subject === "[Portfolio] Internship" && m.auth === "Bearer re_test", "email: lowercase recipient, reply-to visitor, subject, bearer key");
ok(!/\r|\n/.test(m.text.split("\n---")[1].split("\n")[1].replace("From: ", "")) && !m.text.includes("Bcc:\r"), "header injection stripped from name");
let blocked = false; for (let i = 0; i < 8; i++) { const x = await post("/api/contact", good); if (x.status === 429) { blocked = true; break; } }
ok(blocked, "contact rate limit returns 429");

srv.kill(); mock.close();
console.log(fail ? `\n${fail} FAILED` : "\nAll API tests passed"); process.exit(fail ? 1 : 0);
