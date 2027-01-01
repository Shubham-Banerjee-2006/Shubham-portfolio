import gsap from "gsap";
import { $, $$, reduceMotion } from "./util.js";

/* Cinematic loading sequence. Resolves as the panels start to open so the hero intro can overlap. */
const onScreen = () => new Promise((done) => {
  const seen = () => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); done(); } });
    io.observe(document.getElementById("loader"));
  };
  if (document.visibilityState === "visible") seen();
  else document.addEventListener("visibilitychange", function f() { if (document.visibilityState === "visible") { document.removeEventListener("visibilitychange", f); seen(); } });
});

export async function runLoader(ready) {
  if ($("#loader")) await onScreen();
  return new Promise((resolve) => {
    const L = $("#loader"); if (!L) return resolve();
    document.body.classList.add("locked");
    const num = $("#loader-num"), bar = $("#loader-bar"), log = $("#loader-log");
    const logs = ["init · runtime", "loading · typefaces", "mounting · motion", "warming · physics", "compiling · projects", "ready"];
    let finished = false;
    const finish = () => { if (finished) return; finished = true; document.body.classList.remove("locked"); L.remove(); resolve(); };

    if (reduceMotion()) {
      Promise.all([Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]), new Promise((r) => setTimeout(r, 2200))]).then(() => { gsap.to(L, { opacity: 0, duration: 0.4, onComplete: finish }); });
      return;
    }
    const letters = $$("#loader-word span");
    gsap.set(letters, { clipPath: "inset(-30% 100% -30% -10%)" });
    const o = { v: 0 };
    const tl = gsap.timeline();
    tl.to(letters, { clipPath: "inset(-30% -10% -30% -10%)", duration: 0.8, ease: "power1.inOut", stagger: 0.65 }, 0.1)
      .to(o, { v: 100, duration: 2.5, ease: "power1.inOut", onUpdate() {
        const v = Math.round(o.v); num.textContent = v + "%";
        bar.style.transform = `scaleX(${v / 100})`;  log.textContent = logs[Math.min(logs.length - 1, Math.floor((v / 100) * logs.length))];
      } }, 0)
      .add(() => { tl.pause(); Promise.race([ready, new Promise((r) => setTimeout(r, 4000))]).then(() => tl.play()); })
      .to([".loader__top", ".loader__bottom"], { opacity: 0, duration: 0.35 }, ">0.1")
      .to("#loader-word", { y: -60, opacity: 0, duration: 0.6, ease: "power3.in" }, "+=1.1")
      .add(() => resolve(), ">-0.05")
      .to(".loader__panel--t", { yPercent: -101, duration: 1.1, ease: "power4.inOut" }, "<0.1")
      .to(".loader__panel--b", { yPercent: 101, duration: 1.1, ease: "power4.inOut" }, "<")
      .add(finish);
    setTimeout(finish, 12000); // failsafe
  });
}
