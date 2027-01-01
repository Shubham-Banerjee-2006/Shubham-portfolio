import { $, on, reduceMotion } from "./util.js";
import { PLAYGROUND, SKILLS } from "../data.js";

/*
 * Draggable physics playground (Matter.js, loaded on demand).
 * - Custom drag constraint so touch users can still scroll the page: a finger only captures the
 *   gesture when it lands on a body.
 * - Simulation + drawing pause when the section is off-screen; sleeping bodies cost nothing.
 */
export async function initPhysics() {
  const wrap = $("#phys"), cv = $("#phys-canvas");
  if (!wrap || !cv) return () => {};
  const ctx = cv.getContext("2d");
  let Matter = null, engine, items = [], drag = null, raf = 0, visible = false, started = false, dpr = 1, W = 0, H = 0, fs = 16;
  let theme = {};
  const timers = [];

  const groupOf = (name) => SKILLS.find((g) => g.items.includes(name)) || SKILLS[0];
  const hex2rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  function readTheme() {
    const cs = getComputedStyle(document.documentElement);
    theme = { ink: cs.getPropertyValue("--ink").trim(), bg: cs.getPropertyValue("--bg2").trim(), light: document.documentElement.dataset.theme === "light" };
  }

  function build() {
    const { Engine, Bodies, Composite } = Matter;
    cancelAnimationFrame(raf); raf = 0;
    timers.forEach(clearTimeout); timers.length = 0;
    items = []; drag = null;
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = wrap.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    engine = Engine.create({ gravity: { y: 1.05 }, enableSleeping: true });
    const t = 80;
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
      Bodies.rectangle(-t / 2, H / 2, t, H * 6, { isStatic: true }),
      Bodies.rectangle(W + t / 2, H / 2, t, H * 6, { isStatic: true }),
    ]);
    fs = W < 560 ? 14 : W < 900 ? 17 : 20;
    ctx.font = `600 ${fs}px "Bricolage Grotesque Variable", system-ui, sans-serif`;
    const names = [...PLAYGROUND].sort(() => Math.random() - 0.5);
    names.forEach((n, k) => {
      const w = ctx.measureText(n).width + fs * 2.3, h = fs * 2.7, g = groupOf(n);
      const spawn = () => {
        const b = Bodies.rectangle(W * 0.12 + Math.random() * W * 0.76, -h - Math.random() * 120, w, h, {
          chamfer: { radius: h / 2 }, restitution: 0.38, friction: 0.15, frictionAir: 0.004, density: 0.0018, sleepThreshold: 90,
        });
        Matter.Body.setAngle(b, (Math.random() - 0.5) * 1.4);
        Composite.add(engine.world, b);
        items.push({ b, w, h, n, c: g.c });
      };
      if (reduceMotion()) spawn(); else timers.push(setTimeout(spawn, k * 110));
    });
    if (reduceMotion()) for (let i = 0; i < 240; i++) Engine.update(engine, 1000 / 60); // pre-settle, no motion
    if (visible) raf = requestAnimationFrame(frame);
  }

  function frame() {
    raf = 0;
    if (!visible) return;
    Matter.Engine.update(engine, 1000 / 60);
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `600 ${fs}px "Bricolage Grotesque Variable", system-ui, sans-serif`;
    for (const { b, w, h, n, c } of items) {
      ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
      ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
      ctx.fillStyle = hex2rgba(c, theme.light ? 0.28 : 0.16); ctx.fill();
      ctx.lineWidth = drag && drag.bodyB === b ? 2.5 : 1.4; ctx.strokeStyle = c; ctx.stroke();
      ctx.fillStyle = theme.ink; ctx.fillText(n, 0, 1);
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }

  /* ───── pointer / touch drag ───── */
  const local = (cx, cy) => { const r = cv.getBoundingClientRect(); return { x: cx - r.left, y: cy - r.top }; };
  const hit = (p) => Matter.Query.point(items.map((i) => i.b), p)[0];
  function grab(p) {
    const b = hit(p); if (!b) return false;
    Matter.Sleeping.set(b, false);
    drag = Matter.Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.16, damping: 0.12, length: 0 });
    Matter.Composite.add(engine.world, drag);
    return true;
  }
  const release = () => { if (drag) { Matter.Composite.remove(engine.world, drag); drag = null; } cv.style.cursor = ""; };
  const moveTo = (p) => { if (drag) { drag.pointA = p; if (drag.bodyB) Matter.Sleeping.set(drag.bodyB, false); } };

  cv.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || !Matter) return;
    if (grab(local(e.clientX, e.clientY))) { cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; e.preventDefault(); }
  });
  cv.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !Matter) return;
    const p = local(e.clientX, e.clientY);
    if (drag) moveTo(p); else cv.style.cursor = hit(p) ? "grab" : "";
  });
  cv.addEventListener("pointerup", (e) => { if (e.pointerType !== "touch") release(); });
  cv.addEventListener("pointercancel", release);
  cv.addEventListener("touchstart", (e) => {
    const t = e.touches[0]; if (!t || !Matter) return;
    if (grab(local(t.clientX, t.clientY))) e.preventDefault(); // only block scrolling when a pill is touched
  }, { passive: false });
  cv.addEventListener("touchmove", (e) => { if (drag) { e.preventDefault(); const t = e.touches[0]; moveTo(local(t.clientX, t.clientY)); } }, { passive: false });
  cv.addEventListener("touchend", release);
  cv.addEventListener("touchcancel", release);

  /* ───── lifecycle ───── */
  const io = new IntersectionObserver(async ([en]) => {
    visible = en.isIntersecting;
    if (visible && !started) {
      started = true;
      Matter = (await import("matter-js")).default;
      readTheme(); build();
    } else if (visible && Matter && !raf) raf = requestAnimationFrame(frame);
    else if (!visible) { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: "120px" });
  io.observe(wrap);

  let rt;
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (Matter && Math.abs(wrap.clientWidth - W) > 1) build(); }, 250); });
  ro.observe(wrap);
  $("#phys-reset")?.addEventListener("click", () => { if (Matter) build(); });
  on("themechange", () => { readTheme(); });
  readTheme();

  // accessible text alternative
  const sr = $("#stack-sr"); if (sr) sr.innerHTML = PLAYGROUND.map((n) => `<li>${n}</li>`).join("");

  return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
}
