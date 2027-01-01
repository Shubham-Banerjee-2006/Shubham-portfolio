import "@fontsource/anton";
import "@fontsource/mr-dafoe";
import "@fontsource/mrs-saint-delafield";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/jetbrains-mono";
import "./styles/base.css";
import "./styles/sections.css";
import "./styles/art.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { $ } from "./modules/util.js";
import { initTheme, toggleTheme } from "./modules/theme.js";
import { initSmooth } from "./modules/smooth.js";
import { initContent } from "./modules/content.js";
import { runLoader } from "./modules/loader.js";
import { prepareHero, playHeroIntro, initHeroPointer, initClock } from "./modules/hero.js";
import { initCine } from "./modules/cine.js";
import { initScenes } from "./modules/scenes.js";
import { initNav } from "./modules/nav.js";
import { initContact } from "./modules/contact.js";
import { initChatLauncher } from "./modules/chat-launcher.js";

gsap.registerPlugin(ScrollTrigger, SplitText);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

async function boot() {
  initTheme();
  await initContent();           // renders sections from data.js
  initSmooth();
  initChatLauncher();
  initContact();
  initClock();
  $("#theme-btn").addEventListener("click", (e) => toggleTheme({ x: e.clientX, y: e.clientY }));

  const heroImg = $(".hero__frame img");
  const ready = Promise.all([document.fonts.ready, heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve()]);
  const prep = prepareHero();
  const loaded = runLoader(Promise.all([ready, prep]));
  await Promise.all([prep]);
  await loaded;

  initScenes();
  initNav();
  initHeroPointer();
  initCine();
  playHeroIntro();
  scrollTo(0, 0);
  ScrollTrigger.sort();
  ScrollTrigger.refresh();

  // heavier modules after first paint
  (window.requestIdleCallback || ((f) => setTimeout(f, 500)))(async () => {
    import("./modules/physics.js").then((m) => m.initPhysics());
    import("./modules/hero-gl.js").then((m) => m.initHeroGL()).catch(() => {});
  }, { timeout: 2500 });

  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 250); });
  document.documentElement.classList.add("ready");
  window.__ready = true;
}
boot().catch((e) => { console.error(e); document.getElementById("loader")?.remove(); document.body.classList.remove("locked"); });

// wake the free backend early, so chat and the contact form answer quickly
fetch("/api/health").catch(() => {});
