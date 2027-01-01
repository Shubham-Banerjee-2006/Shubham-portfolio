/* v6: cinematic 3D layer. Content stays visible even if this never runs. */
export function initCine() {
  const root = document.documentElement, top = document.querySelector("#top");
  new IntersectionObserver(([e]) => root.classList.toggle("past-hero", e.intersectionRatio < 0.6), { threshold: [0, 0.6, 1] }).observe(top);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  showreel(calm);
  initZoom();
  if (calm) return;

  const ring = document.createElement("div");
  ring.className = "orbit3d"; ring.setAttribute("aria-hidden", "true");
  const words = ["Python", "React", "FastAPI", "Scikit-learn", "Node.js", "SQL", "C++", "Docker"];
  ring.innerHTML = words.map((w, i) => `<span style="--a:${(i * 360) / words.length}deg">${w}</span>`).join("");
  document.querySelector("#hero-portrait")?.append(ring);

  const cards = [...document.querySelectorAll(".pc")];
  let queued = false;
  const paint = () => {
    queued = false;
    const h = innerHeight;
    for (const c of cards) {
      const r = c.parentElement.getBoundingClientRect().top + c.offsetTop;
      const t = Math.min(1, Math.max(0, (r - h * 0.45) / (h * 0.55))); // 0 once the card is in view
      c.style.transform = `perspective(1400px) translateY(${t * 60}px) rotateX(${t * 18}deg) scale(${1 - t * 0.08})`;
    }
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
  paint();

  if (!matchMedia("(hover: hover)").matches) return;
  const tilt = (area, target, deg) => {
    area.addEventListener("pointermove", (e) => {
      const r = area.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      target.style.transform = `perspective(900px) rotateY(${(x - 0.5) * deg}deg) rotateX(${(0.5 - y) * deg}deg) scale(1.03)`;
      area.style.setProperty("--gx", x * 100 + "%"); area.style.setProperty("--gy", y * 100 + "%");
    });
    area.addEventListener("pointerleave", () => (target.style.transform = ""));
  };
  cards.forEach((c) => tilt(c, c.querySelector(".pc__img"), 12));
  const frame = document.querySelector(".hero__frame");
  if (frame) tilt(top, frame, 14);
}

/* 3D project carousel: built from the project cards, drag to spin, tap to jump */
function showreel(calm) {
  const host = document.querySelector("#cases"), cards = [...document.querySelectorAll(".pc")].slice(0, 4);
  if (!host || !cards.length) return;
  const reel = document.createElement("div"), ring = document.createElement("div");
  reel.className = "reel"; ring.className = "reel__ring"; reel.append(ring);
  cards.forEach((c, i) => {
    const b = document.createElement("button"), img = c.querySelector(".pc__img img"), name = c.querySelector("h3").textContent;
    b.type = "button"; b.style.setProperty("--a", (i * 360) / cards.length + "deg");
    b.setAttribute("aria-label", "Go to " + name);
    if (img) b.append(img.cloneNode());
    b.append(Object.assign(document.createElement("span"), { textContent: name }));
    b.addEventListener("click", () => { if (moved < 8) c.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); });
    ring.append(b);
  });
  host.before(reel);
  let angle = 0, last = null, moved = 0, seen = false;
  const set = () => (ring.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(-6deg) rotateY(${angle}deg)`);
  reel.addEventListener("pointerdown", (e) => { last = e.clientX; moved = 0; });
  addEventListener("pointermove", (e) => { if (last === null) return; const d = e.clientX - last; last = e.clientX; moved += Math.abs(d); angle += d * 0.3; set(); });
  const stop = () => (last = null);
  addEventListener("pointerup", stop); addEventListener("pointercancel", stop);
  ring.addEventListener("focusin", (e) => { const i = [...ring.children].indexOf(e.target); if (e.target.matches(":focus-visible")) { angle = (-i * 360) / cards.length; set(); } });
  set();
  if (calm) return;
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(reel);
  (function loop() { if (seen && last === null && !reel.matches(":hover, :focus-within")) { angle -= 0.12; set(); } requestAnimationFrame(loop); })();
}

/* tap a screenshot to see it large */
export function initZoom() {
  const d = document.createElement("dialog"), img = document.createElement("img");
  d.className = "zoom"; d.setAttribute("aria-label", "Screenshot, click to close"); d.append(img); document.body.append(d);
  d.addEventListener("click", () => d.close());
  document.querySelector("#cases")?.addEventListener("click", (e) => {
    if (!e.target.matches(".pc__img img")) return;
    img.src = e.target.src; img.alt = e.target.alt; d.showModal();
  });
}
