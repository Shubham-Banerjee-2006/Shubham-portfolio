import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { $, $$, reduceMotion, isTouch } from "./util.js";
import { ROLES } from "../data.js";

let heroSplits = [], ledeSplit = null, roleTl = null;

/* Build the roles slot-machine: every role is a row of characters, outgoing letters roll up, incoming roll in from below. */
function buildRoles() {
  const host = $("#roles"); host.innerHTML = "";
  const rows = ROLES.map((r, i) => {
    const row = document.createElement("span"); row.className = "roles__item"; row.setAttribute("aria-hidden", i ? "true" : "false");
    row.innerHTML = [...r].map((c) => `<span class="ch">${c === " " ? "&nbsp;" : c}</span>`).join("");
    host.appendChild(row); return row;
  });
  const chars = rows.map((r) => $$(".ch", r));
  chars.forEach((c, i) => gsap.set(c, { yPercent: i ? 120 : 0 }));
  if (reduceMotion()) { rows.forEach((r, i) => (r.style.display = i ? "none" : "block")); return null; }
  const tl = gsap.timeline({ repeat: -1, paused: true });
  ROLES.forEach((_, i) => {
    const cur = chars[i], nxt = chars[(i + 1) % ROLES.length];
    tl.to(cur, { yPercent: -120, rotate: -6, duration: 0.7, ease: "power3.in", stagger: { each: 0.025, from: "start" } }, `+=${i === 0 ? 2.1 : 1.8}`)
      .fromTo(nxt, { yPercent: 120, rotate: 6 }, { yPercent: 0, rotate: 0, immediateRender: false, duration: 0.95, ease: "expo.out", stagger: { each: 0.03, from: "start" } }, "<0.38");
  });
  return tl;
}

export async function prepareHero() {
  await document.fonts.ready;
  const motion = !reduceMotion();
  roleTl = buildRoles();
  if (!motion) return;
  heroSplits = $$(".hero__word").map((w) => SplitText.create(w, { type: "chars", mask: "chars", charsClass: "hc" }));
  gsap.set(heroSplits.flatMap((s) => s.chars), { yPercent: 125 });
  ledeSplit = SplitText.create(".hero__lede", { type: "lines", mask: "lines", autoSplit: true });
  gsap.set(ledeSplit.lines, { yPercent: 110 });
  gsap.set(".hero__frame", { clipPath: "inset(100% 0% 0% 0% round 50%)" });
  gsap.set(".hero__frame img", { scale: 1.4 });
  gsap.set([".hero__meta > *", ".hero__role-label", ".roles", ".hero__cta .btn", ".hero__portrait figcaption", ".hero__scroll"], { opacity: 0, y: 24 });
  gsap.set(".nav > *", { opacity: 0 });
}

export function playHeroIntro() {
  if (reduceMotion()) { roleTl?.play(); return null; }
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  const [l1, l2] = heroSplits.map((s) => s.chars);
  tl.to(l1, { yPercent: 0, duration: 1.5, stagger: { each: 0.05, from: "start" } }, 0)
    .to(l2, { yPercent: 0, duration: 1.5, stagger: { each: 0.05, from: "end" } }, 0.12)
    .to(".hero__frame", { clipPath: "inset(0% 0% 0% 0% round 50%)", duration: 1.7, clearProps: "clipPath", ease: "power4.inOut" }, 0.2)
    .to(".hero__frame img", { scale: 1, duration: 2.2, ease: "power3.out" }, 0.2)
    .to([".hero__meta > *", ".hero__role-label", ".roles", ".hero__portrait figcaption"], { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.7)
    .to(ledeSplit.lines, { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.95)
    .to(".hero__cta .btn", { opacity: 1, y: 0, duration: 0.9, stagger: 0.09 }, 1.2)
    .to(".hero__scroll", { opacity: 1, y: 0, duration: 0.9 }, 1.5)
    .to(".nav > *", { opacity: 1, duration: 0.8, stagger: 0.08 }, 1.0)
    .add(() => roleTl?.play(), 1.6);
  return tl;
}

/* Pointer parallax + spotlight (mouse only — no custom cursor, the system cursor stays). */
export function initHeroPointer() {
  const hero = $("#top"), portrait = $("#hero-portrait"), scan = $(".hero__scan"), light = $("#hero-light");
  if (isTouch() || reduceMotion()) return () => {};
  const px = gsap.quickTo(portrait, "x", { duration: 1, ease: "power3" }), py = gsap.quickTo(portrait, "y", { duration: 1, ease: "power3" });
  const l1 = gsap.quickTo(".hero__line--1", "x", { duration: 1.2, ease: "power3" }), l2 = gsap.quickTo(".hero__line--2", "x", { duration: 1.2, ease: "power3" });
  const move = (e) => {
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    px(-nx * 26); py(-ny * 18); l1(nx * 30); l2(-nx * 40);
    light.style.setProperty("--lx", (e.clientX / innerWidth) * 100 + "%"); light.style.setProperty("--ly", (e.clientY / innerHeight) * 100 + "%");
    const r = portrait.getBoundingClientRect(); scan.style.setProperty("--mx", e.clientX - r.left + "px"); scan.style.setProperty("--my", e.clientY - r.top + "px");
  };
  const leave = () => { px(0); py(0); l1(0); l2(0); scan.style.setProperty("--mx", "-999px"); };
  hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", leave);
  return () => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); };
}

export function initClock() {
  const el = $("#local-time"); if (!el) return;
  const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
  const t = () => (el.textContent = f.format(new Date()) + " IST");
  t(); setInterval(t, 30000);
}

export const rolesTimeline = () => roleTl;
