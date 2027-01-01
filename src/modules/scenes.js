import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { $, $$, reduceMotion } from "./util.js";

/* Every scroll-driven scene. Wrapped in gsap.matchMedia so each breakpoint gets its own timelines
   and everything is reverted cleanly on change. Reduced-motion users get static, fully visible content. */
export function initScenes() {
  const mm = gsap.matchMedia();

  mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 801px)", mobile: "(max-width: 800px)" }, (ctx) => {
    const { desktop, mobile, motion } = ctx.conditions;
    if (!motion) return;

    ScrollTrigger.create({ trigger: "#top", start: "top top", end: "bottom 40%", onToggle: (s) => document.body.classList.toggle("at-hero", s.isActive), onRefresh: (s) => document.body.classList.toggle("at-hero", s.isActive) });
    /* progress bar */
    gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

    /* generic character headings: rise out of a mask + slow lateral drift while passing */
    $$(".sec-title, .case__title").forEach((el) => {
      SplitText.create(el, { type: "chars", mask: "chars", autoSplit: true, onSplit: (s) =>
        gsap.from(s.chars, { yPercent: 118, rotate: 5, duration: 1.2, ease: "expo.out", stagger: 0.035, scrollTrigger: { trigger: el, start: "top 88%", once: true } }) });
      if (el.classList.contains("sec-title") && desktop) gsap.fromTo(el, { xPercent: 2.5 }, { xPercent: -2.5, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    /* line reveals */
    $$("[data-split=lines]").filter((e) => !e.classList.contains("hero__lede")).forEach((el) => {
      SplitText.create(el, { type: "lines", mask: "lines", autoSplit: true, onSplit: (s) =>
        gsap.from(s.lines, { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 88%", once: true } }) });
    });
    $$(".sec-sub").forEach((el) => gsap.from(el, { opacity: 0, y: 24, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
    $$(".eyebrow").forEach((el) => gsap.from(el, { opacity: 0, x: -20, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } }));

    /* HERO: kinetic split — the two name lines slide apart, portrait rises, field recedes */
    const hs = { trigger: "#top", start: "top top", end: "bottom top", scrub: true };
    gsap.timeline({ scrollTrigger: hs })
      .to(".hero__line--1", { xPercent: desktop ? -16 : -10, ease: "none" }, 0)
      .to(".hero__line--2", { xPercent: desktop ? 16 : 10, ease: "none" }, 0)
      .to(".hero__portrait", { yPercent: -14, scale: 1.06, ease: "none" }, 0)
      .to(".hero__frame img", { yPercent: -6, ease: "none" }, 0)
      .to(".hero__gl", { yPercent: 18, opacity: 0.2, ease: "none" }, 0)
      .to([".hero__role", ".hero__intro"], { yPercent: -30, opacity: 0, ease: "none" }, 0);

    /* CASES: pinned stack, previous panel recedes, visual unmasks + parallax */
    $$(".case").forEach((c, i, all) => {
      const vis = $(".case__vis", c), inner = $(".art, img", vis);
      gsap.fromTo(vis, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: c, start: "top 65%", once: true } });
      gsap.from(".case__foot > *", { opacity: 0, y: 40, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 55%", once: true } });
      if (inner && inner.tagName === "IMG") gsap.fromTo(inner, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });

      if (desktop && i < all.length - 1) gsap.to(c, { scale: 0.93, "--dim": 0.6, ease: "none", scrollTrigger: { trigger: all[i + 1], start: "top bottom", end: "top top", scrub: true } });
    });
    gsap.from(".more__row", { opacity: 0, y: 30, stagger: 0.1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".more__list", start: "top 85%", once: true } });

    gsap.from(".facts > div, .about__cols > div", { opacity: 0, y: 30, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".facts", start: "top 90%", once: true } });

    /* STACK + JOURNEY */
    gsap.from(".phys", { clipPath: "inset(12% 8% 12% 8%)", opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".phys", start: "top 85%", once: true } });
    gsap.to("#tl-rail", { scaleY: 1, ease: "none", scrollTrigger: { trigger: "#tl", start: "top 60%", end: "bottom 70%", scrub: true } });
    $$(".tl__item").forEach((it) => {
      gsap.from($$(".tl__when, .tl__role, .tl__org, ul", it), { opacity: 0, y: 40, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: it, start: "top 78%", once: true } });
    });
    gsap.from(".edu > *", { opacity: 0, y: 40, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".edu", start: "top 85%", once: true } });

    /* CERTIFICATES */

    /* CONTACT: closing sequence — oversized lines converge from opposite sides, footer name rises */
    const lines = $$(".ct-line > span");
    lines.forEach((s, i) => gsap.fromTo(s, { xPercent: i % 2 ? 26 : -26 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".contact__pin", start: "top 90%", end: "bottom 55%", scrub: 0.8 } }));
    gsap.from(".contact__info > *", { opacity: 0, y: 40, stagger: 0.1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".contact__grid", start: "top 80%", once: true } });
    gsap.from(".form .field, .form__foot", { opacity: 0, y: 40, stagger: 0.08, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".form", start: "top 85%", once: true } });
    SplitText.create(".foot__big", { type: "chars", mask: "chars", autoSplit: true, onSplit: (s) => gsap.from(s.chars, { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.04, scrollTrigger: { trigger: ".foot", start: "top 92%", once: true } }) });

  });
  return () => mm.revert();
}
