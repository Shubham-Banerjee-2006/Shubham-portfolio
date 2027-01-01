import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { $, $$, reduceMotion } from "./util.js";
import { lenis, scrollToTarget } from "./smooth.js";

/* Menu, anchor navigation with curtain transition, active section tag. */
export function initNav() {
  const nav = $("#nav"), menu = $("#menu"), burger = $("#burger"), curtain = $("#curtain"), label = $("#curtain-label");
  let busy = false, menuOpen = false;

  function setMenu(open) {
    if (open === menuOpen) return; menuOpen = open;
    burger.setAttribute("aria-expanded", String(open)); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("locked", open); open ? lenis?.stop() : lenis?.start();
    if (open) {
      menu.classList.add("open");
      gsap.fromTo(menu, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" });
      gsap.fromTo("#menu a", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.8, ease: "expo.out", delay: 0.25 });
    } else gsap.to(menu, { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: "power4.inOut", onComplete: () => menu.classList.remove("open") });
  }
  burger.addEventListener("click", () => setMenu(!menuOpen));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) setMenu(false); });

  function go(hash) {
    const target = hash === "#top" ? 0 : $(hash); if (target == null) return;
    const y = target === 0 ? 0 : target.getBoundingClientRect().top + scrollY;
    const far = Math.abs(y - scrollY) > innerHeight * 1.4;
    if (reduceMotion()) return scrollToTarget(y, { immediate: true });
    if (!far) return scrollToTarget(target === 0 ? 0 : target, { offset: 0 });
    if (busy) return; busy = true;
    label.textContent = (target === 0 ? "Intro" : target.dataset.sec || "");
    gsap.timeline({ onComplete: () => (busy = false) })
      .set(curtain, { yPercent: 100, y: 0 }).set(curtain, { clearProps: "transform" })
      .fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.65, ease: "power4.inOut" })
      .add(() => { scrollToTarget(y, { immediate: true, force: true }); ScrollTrigger.update(); })
      .to(curtain, { yPercent: -100, duration: 0.75, ease: "power4.inOut" }, "+=0.12")
      .set(curtain, { yPercent: 100 });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-nav]"); if (!a) return;
    const h = a.getAttribute("href"); if (!h || !h.startsWith("#")) return;
    e.preventDefault();
    if (menuOpen) { setMenu(false); setTimeout(() => go(h), 450); } else go(h);
    history.replaceState(null, "", h);
  });

  // active section + tag + hide-on-scroll
  const links = $$(".nav__links a");
  const order = $$(".nav__links a").map((a) => a.getAttribute("href"));
  $$("[data-sec]").forEach((s, i) => ScrollTrigger.create({
    trigger: s, start: "top 55%", end: "bottom 55%",
    onToggle: (self) => { if (!self.isActive) return; const k = order.indexOf("#" + s.id); $("#sectag-n").textContent = k >= 0 ? String(k + 1).padStart(2, "0") : "✦"; $("#sectag-t").textContent = s.dataset.sec; links.forEach((l) => l.classList.toggle("on", l.getAttribute("href") === "#" + s.id)); },
  }));
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => { const y = self.scroll(); nav.classList.toggle("hide", self.direction === 1 && y > 500 && !menuOpen); } });
}
