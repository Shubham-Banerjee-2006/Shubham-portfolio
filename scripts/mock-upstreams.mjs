// Fake Anthropic + Resend servers for trying the UI locally without keys:
//   node scripts/mock-upstreams.mjs &
//   ANTHROPIC_API_KEY=x ANTHROPIC_API_URL=http://localhost:9911/anthropic RESEND_API_KEY=x RESEND_API_URL=http://localhost:9911/resend node server.js
import http from "node:http";
http.createServer(async (req, res) => {
  let b = ""; for await (const c of req) b += c; const j = b ? JSON.parse(b) : {};
  if (req.url === "/anthropic") {
    const last = j.messages[j.messages.length - 1].content;
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    const text = `You asked: **${last.slice(0, 60)}**\n\n- Streaming works\n- Markdown works\n\n\`\`\`python\ndef add(a, b):\n    return a + b\n\`\`\`\n`;
    for (const t of text.match(/.{1,6}/gs)) { res.write(`data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: t } })}\n\n`); await new Promise((r) => setTimeout(r, 15)); }
    res.write(`data: ${JSON.stringify({ type: "message_stop" })}\n\n`); return res.end();
  }
  if (req.url === "/resend") { console.log("EMAIL", j.to, j.subject); res.setHeader("content-type", "application/json"); return res.end('{"id":"mock"}'); }
  res.statusCode = 404; res.end();
}).listen(9911, () => console.log("mock upstreams on :9911"));
