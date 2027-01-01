import { marked } from "marked";
import DOMPurify from "dompurify";
import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
import js from "highlight.js/lib/languages/javascript";
import ts from "highlight.js/lib/languages/typescript";
import c from "highlight.js/lib/languages/c";
import cpp from "highlight.js/lib/languages/cpp";
import java from "highlight.js/lib/languages/java";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import css from "highlight.js/lib/languages/css";
import xml from "highlight.js/lib/languages/xml";
import sql from "highlight.js/lib/languages/sql";
import { $, el, emit } from "./util.js";
import { offlineAnswer } from "./chat-offline.js";
import { PROFILE } from "../data.js";

Object.entries({ python, javascript: js, typescript: ts, c, cpp, java, bash, json, css, xml, sql }).forEach(([n, l]) => hljs.registerLanguage(n, l));
hljs.registerAliases(["js", "jsx"], { languageName: "javascript" }); hljs.registerAliases(["py"], { languageName: "python" });
hljs.registerAliases(["sh", "shell", "zsh"], { languageName: "bash" }); hljs.registerAliases(["html"], { languageName: "xml" }); hljs.registerAliases(["ts", "tsx"], { languageName: "typescript" });
marked.setOptions({ gfm: true, breaks: true });
DOMPurify.addHook("afterSanitizeAttributes", (n) => { if (n.tagName === "A") { n.setAttribute("target", "_blank"); n.setAttribute("rel", "noopener noreferrer"); } });

const SUGS = {
  portfolio: ["What are Shubham's strongest projects?", "Summarise his resume in five lines", "Which certificates does he have?", "How can I contact him?"],
  general: ["Explain Big-O notation with Python examples", "How does gradient descent work?", "Write a Python function to merge intervals", "Help me prepare for a SQL interview"],
};
const KEY = "shubham-ai-chat";

export function createChat() {
  const panel = $("#ai"), log = $("#ai-log"), form = $("#ai-form"), input = $("#ai-input"), send = $("#ai-send"), state = $("#ai-state"), sugs = $("#ai-sugs");
  let messages = [], mode = "portfolio", busy = false, ctrl = null, opened = false;
  try { const s = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (s) { messages = s.messages || []; mode = s.mode === "general" ? "general" : "portfolio"; } } catch (e) {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ messages: messages.slice(-30), mode })); } catch (e) {} };

  /* ───── rendering ───── */
  function renderMarkdown(node, text, streaming) {
    node.innerHTML = DOMPurify.sanitize(marked.parse(text || ""));
    node.querySelectorAll("pre").forEach((pre) => {
      const code = pre.querySelector("code"); if (!code) return;
      const lang = (code.className.match(/language-(\w+)/) || [])[1] || "";
      try { if (lang && hljs.getLanguage(lang)) hljs.highlightElement(code); else if (!streaming) hljs.highlightElement(code); } catch (e) {}
      const box = el("div", "codebox", `<div class="codebox__bar"><span class="mono">${lang || "code"}</span><button type="button">Copy</button></div>`);
      pre.replaceWith(box); box.append(pre);
      box.querySelector("button").addEventListener("click", async (ev) => { try { await navigator.clipboard.writeText(code.innerText); ev.target.textContent = "Copied ✓"; } catch (e) { ev.target.textContent = "Press Ctrl+C"; } setTimeout(() => (ev.target.textContent = "Copy"), 1800); });
    });
    if (streaming) node.classList.add("caret"); else node.classList.remove("caret");
  }
  const toBottom = () => { log.scrollTop = log.scrollHeight; };
  function add(role, text) {
    const m = el("div", "msg msg--" + (role === "user" ? "me" : "bot"));
    if (role === "user") m.textContent = text; else renderMarkdown(m, text);
    log.append(m); toBottom(); return m;
  }
  function paintAll() {
    log.innerHTML = "";
    if (!messages.length) {
      const w = el("div", "msg msg--bot");
      renderMarkdown(w, `Hi, I'm **SHUBHAM AI**. Ask me about Shubham's projects, skills and experience, or use me as a general assistant for code, machine learning, maths, interviews and careers.`);
      log.append(w);
    } else messages.forEach((m) => add(m.role, m.content));
    renderSugs();
  }
  function renderSugs() {
    sugs.hidden = messages.length > 0; sugs.innerHTML = "";
    const pick = mode === "general" ? SUGS.general : SUGS.portfolio;
    pick.forEach((t) => { const b = el("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", () => submit(t)); sugs.append(b); });
  }
  function setMode(m) {
    mode = m; save();
    document.querySelectorAll(".ai__modes button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.mode === m)));
    const ph = { general: "Ask me anything", portfolio: "Ask about Shubham's work and background" };
    input.placeholder = ph[m]; if (!messages.length) renderSugs();
  }
  const setBusy = (v, label) => { busy = v; panel.dataset.busy = v ? "1" : "0"; send.disabled = v; state.textContent = label || (v ? "Thinking…" : "Ready"); };

  /* ───── networking ───── */
  async function submit(text) {
    text = (text ?? input.value).trim(); if (!text || busy) return;
    input.value = ""; autosize();
    messages.push({ role: "user", content: text }); add("user", text); save(); sugs.hidden = true;
    const bot = el("div", "msg msg--bot", `<span class="typing" aria-label="SHUBHAM AI is typing"><i></i><i></i><i></i></span>`);
    log.append(bot); toBottom(); setBusy(true);
    ctrl = new AbortController();
    let full = "", note = "";
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal, body: JSON.stringify({ mode, messages: messages.slice(-14) }) });
      if (!r.ok) { const j = await r.json().catch(() => ({})); const err = new Error(j.error || "error"); err.status = r.status; throw err; }
      const reader = r.body.getReader(), dec = new TextDecoder(); let buf = "", raf = 0;
      const paint = () => { raf = 0; renderMarkdown(bot, full, true); toBottom(); };
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i; while ((i = buf.indexOf("\n\n")) >= 0) {
          const ev = buf.slice(0, i); buf = buf.slice(i + 2);
          const line = ev.split("\n").find((l) => l.startsWith("data: ")); if (!line) continue;
          const d = line.slice(6); if (d === "[DONE]") continue;
          let o; try { o = JSON.parse(d); } catch (e) { continue; }
          if (o.error) throw Object.assign(new Error(o.error), { status: 502, midstream: true });
          if (o.t) { full += o.t; if (!raf) raf = requestAnimationFrame(paint); }
        }
      }
      if (!full.trim()) throw Object.assign(new Error("empty"), { status: 502 });
      renderMarkdown(bot, full, false);
    } catch (err) {
      if (err.name === "AbortError") { full = full || "_Stopped._"; renderMarkdown(bot, full, false); }
      else if (full) { renderMarkdown(bot, full, false); note = "Connection interrupted — response may be incomplete."; }
      else if (err.status === 429) { full = "You're sending messages quickly. Please wait a minute and try again."; renderMarkdown(bot, full, false); }
      else {
        const off = mode !== "general" ? offlineAnswer(text) : null;
        if (off) { full = off; renderMarkdown(bot, full, false); note = "Live AI is offline — answered from portfolio data."; setBusy(false, "Offline mode"); }
        else {
          full = mode === "general"
            ? "The live AI service isn't reachable right now, so I can't answer general questions. Portfolio questions about Shubham still work offline — try switching to **About me**."
            : `The live AI service isn't reachable right now. I can still answer questions about Shubham's projects, skills, education, experience, certificates and contact details. You can also email [${PROFILE.email.toLowerCase()}](mailto:${PROFILE.email.toLowerCase()}).`;
          renderMarkdown(bot, full, false); setBusy(false, "Offline mode");
        }
      }
    } finally {
      if (note) bot.append(el("span", "msg__note", note));
      messages.push({ role: "assistant", content: full }); save();
      if (busy) setBusy(false); ctrl = null; toBottom();
    }
  }

  /* ───── controls ───── */
  const autosize = () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 140) + "px"; };
  input.addEventListener("input", autosize);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } });
  form.addEventListener("submit", (e) => { e.preventDefault(); submit(); });
  $("#ai-reset").addEventListener("click", () => { ctrl?.abort(); messages = []; save(); setBusy(false); paintAll(); input.focus(); });
  $("#ai-close").addEventListener("click", () => close());
  document.querySelectorAll(".ai__modes button").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  function open() {
    panel.removeAttribute("inert"); panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); document.body.classList.add("ai-open");
    if (!opened) { opened = true; paintAll(); setMode(mode); }
    setTimeout(() => input.focus({ preventScroll: true }), 350); emit("ai", true);
  }
  function close() {
    panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); panel.setAttribute("inert", ""); document.body.classList.remove("ai-open"); emit("ai", false);
    document.querySelector("#ai-fab")?.focus({ preventScroll: true });
  }
  return { open, close };
}
