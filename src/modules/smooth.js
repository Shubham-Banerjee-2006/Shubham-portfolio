import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { on, reduceMotion } from "./util.js";

export let lenis = null;

export function initSmooth() {
  on("lock", (v) => document.body.classList.toggle("locked", !!v));
  if (reduceMotion()) return null;
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  on("lock", (v) => (v ? lenis.stop() : lenis.start()));
  return lenis;
}

export function scrollToTarget(target, opts = {}) {
  if (lenis) lenis.scrollTo(target, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });
  else if (typeof target === "number") scrollTo({ top: target, behavior: opts.immediate ? "auto" : "smooth" });
  else target.scrollIntoView({ behavior: opts.immediate ? "auto" : "smooth" });
}
