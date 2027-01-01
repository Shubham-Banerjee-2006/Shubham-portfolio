import { emit, reduceMotion } from "./util.js";

const root = document.documentElement;
const meta = () => document.getElementById("meta-theme");
export const getTheme = () => (root.getAttribute("data-theme") === "light" ? "light" : "dark");

function apply(t) {
  root.setAttribute("data-theme", t);
  try { localStorage.setItem("theme", t); } catch (e) {}
  const m = meta();
  if (m) m.setAttribute("content", t === "light" ? "#e9e4d8" : "#0b0b0a");
  emit("themechange", t);
}

/* Switch theme. `origin` = {x,y} viewport point the light spreads from (the theme button). */
export function setTheme(t, origin) {
  if (t === getTheme()) return;
  const x = origin ? origin.x : innerWidth - 80, y = origin ? origin.y : 60;
  if (document.startViewTransition && !reduceMotion()) {
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => apply(t));
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 1100, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  } else {
    root.classList.add("theme-fade");
    apply(t);
    setTimeout(() => root.classList.remove("theme-fade"), 800);
  }
}
export const toggleTheme = (origin) => setTheme(getTheme() === "dark" ? "light" : "dark", origin);
export function initTheme() { apply(getTheme()); }
