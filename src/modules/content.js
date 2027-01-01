import { $, $$, esc, emit } from "./util.js";
import { artFor } from "./art.js";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ICONS } from "../icons.js";
import {
  PROFILE, PROJECTS, EXPERIENCE, EDUCATION, ACHIEVEMENTS, BIO, INTERESTS, SKILLS, CERTS, certFile, certThumb, AVAILABILITY,
} from "../data.js";

const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
let shots = {};

const visual = (p, cls = "") => (shots[p.id] ? `<img src="/screens/${esc(shots[p.id])}" alt="Cover image of ${esc(p.title)}" loading="lazy" decoding="async">` : `<div class="art ${cls}">${artFor(p)}</div>`);

/* ─────────── Work ─────────── */
function renderCases() {
  const host = $("#cases"); if (!host) return;
  host.innerHTML = PROJECTS.map((p) => `
    <article class="pc" id="case-${p.id}">
      <div class="pc__img">${visual(p)}</div>
      <div class="pc__txt">
        <h3 class="display">${esc(p.title)}</h3>
        <p class="pc__tag">${esc(p.tagline)}</p>
        <p>${esc(p.intro)}</p><p>${esc(p.approach)}</p>
        <ul class="pc__stack">${p.stack.map((x) => `<li class="chip">${esc(x)}</li>`).join("")}</ul>
        <div class="pc__act">
          ${p.live ? `<a class="btn btn--primary" href="${esc(p.live)}" target="_blank" rel="noopener noreferrer"><span>Open live project</span></a>` : ""}
          <a class="btn" href="${esc(p.code || PROFILE.github)}" target="_blank" rel="noopener noreferrer"><span>${p.code ? "GitHub code" : "GitHub profile"}</span></a>
          <button class="btn" type="button" data-case="${p.id}"><span>Full details</span></button>
        </div>
      </div>
    </article>`).join("");

  const extra = [...host.querySelectorAll(".pc")].slice(4), btn = $("#view-more");
  extra.forEach((el) => (el.hidden = true));
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    extra.forEach((el) => (el.hidden = !open));
    btn.setAttribute("aria-expanded", String(open));
    btn.firstElementChild.textContent = open ? "Show fewer projects" : "View more projects";
    ScrollTrigger.refresh();
    (open ? extra[0] : btn).scrollIntoView({ behavior: "smooth", block: "center" });
  });

  const more = PROJECTS.filter((p) => p.tier === "more");
  $("#more-list").innerHTML = more.map((p, i) => `
    <li><button class="more__row" type="button" data-case="${p.id}" data-i="${i}">
      ${visual(p)}<span class="mono">${p.n}</span><b>${esc(p.title)}${p.pending ? '<span class="pend">DETAILS SOON</span>' : ""}</b><small>${esc(p.intro)}</small>
    </button></li>`).join("");
  const peek = $("#more-peek");
  const show = (i) => { peek.innerHTML = visual(more[i]); $$(".more__row").forEach((r) => r.classList.toggle("on", +r.dataset.i === i)); };
  show(0);
  $$(".more__row").forEach((r) => { const f = () => show(+r.dataset.i); r.addEventListener("pointerenter", f); r.addEventListener("focus", f); });
}

/* ─────────── Case-study dialog ─────────── */
function initCaseDialog() {
  const dlg = $("#case-dlg"), body = $("#case-body"); if (!dlg) return;
  let idx = 0;
  const list = PROJECTS;
  const links = (p) => {
    const a = [];
    if (p.live) a.push(`<a class="btn btn--primary" href="${esc(p.live)}" target="_blank" rel="noopener noreferrer"><span>Live project</span>${arrow}</a>`);
    a.push(`<a class="btn" href="${esc(p.code || PROFILE.github)}" target="_blank" rel="noopener noreferrer"><span>${p.code ? "GitHub repository" : "GitHub profile"}</span>${arrow}</a>`);
    return a.length ? a.join("") : `<p class="mono" style="color:var(--mute)">Links will be added soon.</p>`;
  };
  function render(i) {
    idx = (i + list.length) % list.length; const p = list[idx];
    $("#case-count").textContent = `Project ${p.n} / ${String(list.length).padStart(2, "0")}`;
    const block = (h, c) => (c ? `<section class="cd-block"><h3 class="mono">${h}</h3>${c}</section>` : "");
    body.innerHTML = `
      <div class="cd-hero"><h2 class="display" id="case-title">${esc(p.title)}</h2><p>${esc(p.tagline)}</p></div>
      <div class="cd-vis">${visual(p)}</div>
      ${p.facts ? `<div class="cd-facts">${p.facts.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>` : ""}
      <div class="cd-grid">
        ${block("Introduction", `<p>${esc(p.intro)}</p>`)}
        ${block("Problem", p.problem && `<p>${esc(p.problem)}</p>`)}
        ${block("Technical approach", p.approach && `<p>${esc(p.approach)}</p>`)}
        ${block("Key details", p.details && `<div><ul style="list-style:disc;padding-left:20px;display:grid;gap:8px;max-width:62ch">${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>`)}
        ${block("My contribution", p.contribution && `<p>${esc(p.contribution)}</p>`)}
        ${block("Technology stack", `<div class="case__stack" style="display:flex;flex-wrap:wrap;gap:6px">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>`)}
        ${block("Links", `<div class="cd-actions">${links(p)}</div>`)}
      </div>
      <div class="cd-nav"><button class="btn" type="button" data-step="-1"><span>← ${esc(list[(idx - 1 + list.length) % list.length].title)}</span></button><button class="btn" type="button" data-step="1"><span>${esc(list[(idx + 1) % list.length].title)} →</span></button></div>`;
    body.scrollTop = 0;
    dlg.setAttribute("aria-labelledby", "case-title");
  }
  const open = (id) => { render(Math.max(0, list.findIndex((p) => p.id === id))); if (!dlg.open) { dlg.showModal(); emit("lock", true); } };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-case]"); if (b) { e.preventDefault(); open(b.dataset.case); }
    const s = e.target.closest("[data-step]"); if (s && dlg.contains(s)) render(idx + +s.dataset.step);
  });
  $("#case-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => emit("lock", false));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
}

/* ─────────── Journey ─────────── */
function renderJourney() {
  $("#tl-list").innerHTML = EXPERIENCE.map((x) => `
    <li class="tl__item">
      <div class="tl__year" aria-hidden="true">${x.year}</div>
      <p class="tl__when mono">${esc(x.when)}</p>
      <h3 class="tl__role">${esc(x.role)}</h3>
      <p class="tl__org">${esc(x.org)}${x.place ? ` · ${esc(x.place)}` : ""}</p>
      <ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    </li>`).join("");
  const e = EDUCATION;
  $("#education").innerHTML = `
    <div class="edu__main"><p class="mono" style="color:var(--accent)">Education · ${esc(e.years)}</p><h3>${esc(e.school)}</h3><p>${esc(e.degree)} · ${esc(e.place)}</p></div>
    <div class="edu__facts">${e.facts.map(([b, s]) => `<div><b>${esc(b)}</b><span class="mono">${esc(s)}</span></div>`).join("")}</div>
    <ul class="edu__ach">${ACHIEVEMENTS.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`;
}

/* ─────────── Tech stack ─────────── */
function mark(n) {
  const i = ICONS[n];
  return i ? `<svg viewBox="0 0 24 24" aria-hidden="true" style="color:${i[0] || "var(--ink)"}"><path fill="currentColor" d="${i[1]}"/></svg>`
    : `<i aria-hidden="true">${esc(n.replace(/[^A-Za-z0-9 ]/g, "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase())}</i>`;
}
function renderStack() {
  const logos = SKILLS.flatMap((g) => g.items).filter((n) => ICONS[n]);
  const half = Math.ceil(logos.length / 2);
  const belt = (list, cls) => `<div class="belt ${cls}"><div>${[...list, ...list].map((n) => `<span>${mark(n)}${esc(n)}</span>`).join("")}</div></div>`;
  $("#belts").innerHTML = belt(logos.slice(0, half), "") + belt(logos.slice(half), "belt--back");
  const grid = $("#skillgrid");
  grid.innerHTML = SKILLS.map((g) => `<article class="sk" style="--c:${g.c}"><h3>${esc(g.group)}<small class="mono">${g.items.length}</small></h3><ul>${g.items.map((n, k) => `<li style="--d:${k * 45}ms">${mark(n)}<span>${esc(n)}</span></li>`).join("")}</ul></article>`).join("");
  grid.addEventListener("pointermove", (e) => {
    const c = e.target.closest(".sk"); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  });
  if (!("IntersectionObserver" in window)) return;
  grid.classList.add("anim");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
  [...grid.children].forEach((c) => io.observe(c));
}

/* ─────────── About ─────────── */
function renderAbout() {
  $("#about-bio").textContent = BIO;
  $("#interests").innerHTML = INTERESTS.map((i) => `<li>${esc(i)}</li>`).join("");
  renderStack();
}

/* ─────────── Certificates: one row, same size ─────────── */
function certCard(c) {
  return `<button class="ccard" type="button" data-cert="${c.n}" aria-label="View certificate: ${esc(c.t)}">
    <span class="ccard__img"><img src="${certThumb(c)}" alt="" loading="lazy" decoding="async"></span>
    <span class="ccard__txt"><span class="ccard__issuer mono">${esc(c.i)}${c.y ? " · " + esc(c.y) : ""}</span><span class="ccard__t">${esc(c.t)}</span></span></button>`;
}
function initCerts() {
  const all = [...CERTS.filter((c) => c.f), ...CERTS.filter((c) => !c.f)];
  const row = $("#certs-row"), viewer = $("#viewer");
  row.innerHTML = all.map(certCard).join("");
  const extra = [...row.children].slice(4), btn = $("#view-certs");
  extra.forEach((el) => (el.hidden = true));
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    extra.forEach((el) => (el.hidden = !open));
    btn.setAttribute("aria-expanded", String(open));
    btn.firstElementChild.textContent = open ? "Show fewer certificates" : "View more certificates";
    ScrollTrigger.refresh();
    (open ? extra[0] : btn).scrollIntoView({ behavior: "smooth", block: "center" });
  });
  $("#certs-count").textContent = `${all.length} certificates. Click one to open it large.`;
  const slide = (d) => row.scrollBy({ left: d * row.clientWidth * 0.8, behavior: "smooth" });
  $("#row-prev").addEventListener("click", () => slide(-1));
  $("#row-next").addEventListener("click", () => slide(1));
  let vi = 0;
  function show(i) {
    vi = (i + all.length) % all.length; const c = all[vi];
    $("#viewer-title").textContent = c.t; $("#viewer-sub").textContent = `${c.i} · ${c.s}${c.y ? " · " + c.y : ""}`;
    const img = $("#viewer-img"); img.src = certFile(c, "jpg"); img.alt = `Certificate: ${c.t}, ${c.i}`;
    $("#viewer-pdf").href = certFile(c, "pdf");
    const v = $("#viewer-verify"); if (c.verify) { v.href = c.verify; v.hidden = false; } else v.hidden = true;
    if (!viewer.open) { viewer.showModal(); emit("lock", true); }
  }
  row.addEventListener("click", (e) => { const b = e.target.closest("[data-cert]"); if (b) show(all.findIndex((c) => c.n === +b.dataset.cert)); });
  $("#viewer-prev").addEventListener("click", () => show(vi - 1));
  $("#viewer-next").addEventListener("click", () => show(vi + 1));
  $("#viewer-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => emit("lock", false));
  viewer.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(vi + 1); if (e.key === "ArrowLeft") show(vi - 1); });
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
}

/* ─────────── Contact details ─────────── */
function initContactDetails() {
  const email = PROFILE.email.toLowerCase();
  const m = $("#mail-link"); m.innerHTML = esc(email).replace("@", "<wbr>@"); m.href = `mailto:${email}`;
  $("#lnk-github").href = PROFILE.github; $("#lnk-linkedin").href = PROFILE.linkedin;
  const btn = $("#copy-email"), lab = $("#copy-label");
  btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(email); lab.textContent = "Copied ✓"; }
    catch (e) { const t = document.createElement("textarea"); t.value = email; document.body.append(t); t.select(); try { document.execCommand("copy"); lab.textContent = "Copied ✓"; } catch (er) { lab.textContent = email; } t.remove(); }
    setTimeout(() => (lab.textContent = "Copy email"), 2200);
  });
  $("#year").textContent = new Date().getFullYear();
}

export async function initContent() {
  try { const r = await fetch("/screens/manifest.json", { cache: "no-cache" }); if (r.ok) shots = await r.json(); } catch (e) { shots = {}; }
  renderCases(); renderAbout(); renderJourney(); initCerts(); initContactDetails(); initCaseDialog();
}
