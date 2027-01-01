import { $, $$ } from "./util.js";
import { PROFILE } from "../data.js";

/* Contact form -> POST /api/contact. Never fakes success: the message is only reported as sent when the server confirms delivery. */
export function initContact() {
  const form = $("#contact-form"); if (!form) return;
  const status = $("#f-status"), btn = $("#f-send"), label = $("#f-label"), started = Date.now();
  const fields = { name: $("#f-name"), email: $("#f-email"), subject: $("#f-subject"), message: $("#f-message") };
  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address."),
    subject: (v) => (v.trim().length >= 3 ? "" : "Please add a short subject."),
    message: (v) => (v.trim().length >= 10 ? "" : "Write at least 10 characters."),
  };
  const mark = (k, msg) => { const f = fields[k].closest(".field"); f.classList.toggle("bad", !!msg); $(`[data-err=${k}]`, form).textContent = msg; fields[k].setAttribute("aria-invalid", msg ? "true" : "false"); };
  Object.keys(fields).forEach((k) => fields[k].addEventListener("blur", () => mark(k, rules[k](fields[k].value))));
  const say = (t, cls) => { status.className = "form__status " + (cls || ""); status.textContent = t; };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let bad = null;
    for (const k of Object.keys(fields)) { const m = rules[k](fields[k].value); mark(k, m); if (m && !bad) bad = k; }
    if (bad) { fields[bad].focus(); return say("Please fix the highlighted fields.", "bad"); }
    btn.classList.add("is-loading"); btn.disabled = true; label.textContent = "Sending"; say("");
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 75000);
    try {
      const r = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ name: fields.name.value, email: fields.email.value, subject: fields.subject.value, message: fields.message.value, website: $("#f-site").value, elapsed: Date.now() - started }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        say("Message delivered. Thank you — I will reply to " + fields.email.value.trim() + " soon.", "ok");
        form.reset(); Object.keys(fields).forEach((k) => mark(k, "")); label.textContent = "Sent ✓";
        setTimeout(() => (label.textContent = "Send message"), 4000);
      } else {
        const mail = PROFILE.email.toLowerCase();
        status.className = "form__status bad";
        status.innerHTML = "";
        status.append((j.error || "The message could not be sent.") + " You can email me directly at ");
        const a = document.createElement("a"); a.href = "mailto:" + mail; a.textContent = mail; a.style.textDecoration = "underline"; status.append(a, ".");
        label.textContent = "Try again";
        if (j.field && fields[j.field]) mark(j.field, j.error);
      }
    } catch (err) {
      say(err.name === "AbortError" ? "The request timed out. Please try again." : "Network error. Please check your connection and try again.", "bad"); label.textContent = "Try again";
    } finally { clearTimeout(timer); btn.classList.remove("is-loading"); btn.disabled = false; }
  });
}
