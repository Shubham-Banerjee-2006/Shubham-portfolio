/* Procedural project artwork (SVG). Uses currentColor + the accent token so it follows the theme.
   Replace any of these with a real screenshot by listing it in /public/screens/manifest.json. */
const A = "var(--accent)";
const grid = `<defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="currentColor" stroke-opacity=".08"/></pattern></defs><rect width="800" height="500" fill="url(#g)"/>`;
const wrap = (inner, label) => `<svg class="art-svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${grid}${inner}</svg>`;
const T = (x, y, s, o = "") => `<text x="${x}" y="${y}" font-family="JetBrains Mono Variable, monospace" font-size="12" letter-spacing="1.5" fill="currentColor" fill-opacity=".65" ${o}>${s}</text>`;

const ART = {
  orbit() {
    const ev = ["LOGS", "SHEETS", "PDFS", "IMAGES", "CCTV"];
    const left = ev.map((s, i) => { const y = 90 + i * 80; return `<rect x="40" y="${y - 20}" width="104" height="40" fill="none" stroke="currentColor" stroke-opacity=".55"/>${T(58, y + 4, s)}<path d="M144 ${y}C230 ${y} 240 250 320 250" fill="none" stroke="${A}" stroke-opacity=".7" stroke-dasharray="4 6" class="flow"/>`; }).join("");
    const ring = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, a2 = ((i + 0.82) / 8) * Math.PI * 2 - Math.PI / 2; const r = 78; return `<path d="M${400 + r * Math.cos(a)} ${250 + r * Math.sin(a)}A${r} ${r} 0 0 1 ${400 + r * Math.cos(a2)} ${250 + r * Math.sin(a2)}" fill="none" stroke="${i < 6 ? A : "currentColor"}" stroke-opacity="${i < 6 ? 1 : 0.4}" stroke-width="7"/>`; }).join("");
    const out = [0, 1, 2].map((i) => `<rect x="560" y="${190 + i * 44}" width="${190 - i * 50}" height="22" fill="${i ? "currentColor" : A}" fill-opacity="${i ? 0.25 : 0.9}"/>${T(560, 183 + i * 44, "HYPOTHESIS " + (i + 1), 'font-size="10"')}`).join("");
    return wrap(`${left}<g class="spin" style="transform-origin:400px 250px">${ring}</g><circle cx="400" cy="250" r="34" fill="none" stroke="currentColor" stroke-opacity=".5"/><circle cx="400" cy="250" r="10" fill="${A}"/>${T(364, 360, "8-STAGE PIPELINE")}<path d="M478 250C520 250 520 230 560 230" fill="none" stroke="${A}" stroke-dasharray="4 6" class="flow"/>${out}${T(560, 140, "INCIDENT TIMELINE")}<path d="M560 160H750" stroke="currentColor" stroke-opacity=".4"/>`, "COSMOS pipeline artwork");
  },
  pulse() {
    const ecg = "M0 200H120L140 200L160 130L190 290L215 90L240 240L260 200H380L400 200L420 140L450 270L475 110L500 230L520 200H800";
    const bars = [0.9, 0.7, 0.55, 0.4, 0.28].map((v, i) => `<rect x="60" y="${330 + i * 28}" width="${v * 330}" height="14" fill="${i ? "currentColor" : A}" fill-opacity="${i ? 0.28 : 0.95}"/>`).join("");
    return wrap(`<path d="${ecg}" fill="none" stroke="${A}" stroke-width="3" stroke-dasharray="900" class="ecg"/><path d="${ecg}" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="3" transform="translate(0 0)"/>${bars}${T(60, 316, "SHAP · FEATURE CONTRIBUTIONS")}<circle cx="640" cy="390" r="64" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="12"/><path d="M640 326A64 64 0 1 1 580 412" fill="none" stroke="${A}" stroke-width="12" stroke-linecap="round"/>${T(604, 394, "RISK")}${T(60, 60, "4-STEP ASSESSMENT")}`, "CardioInsight AI pulse artwork");
  },
  ripple() {
    const rings = [40, 90, 150, 215, 285].map((r, i) => `<circle cx="400" cy="250" r="${r}" fill="none" stroke="${i % 2 ? "currentColor" : A}" stroke-opacity="${0.75 - i * 0.12}" class="ring" style="animation-delay:${i * -0.8}s;transform-origin:400px 250px"/>`).join("");
    const b = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-opacity=".5"/><rect x="${x + 16}" y="${y + 15}" width="${w - 32}" height="4" fill="currentColor" fill-opacity=".5"/>`;
    return wrap(`${rings}<circle cx="400" cy="250" r="14" fill="${A}"/>${b(90, 120, 170)}${b(540, 90, 150)}${b(560, 340, 180)}${b(110, 350, 140)}${T(352, 460, "NO SIGN-UP · ROOM CODE")}`, "Whisper ripple artwork");
  },
  link() {
    const sig = ["MODEL", "RULES", "DOMAIN"].map((s, i) => { const y = 170 + i * 80; return `<rect x="300" y="${y - 18}" width="100" height="36" fill="none" stroke="currentColor" stroke-opacity=".55"/>${T(318, y + 4, s)}<path d="M180 250C240 250 250 ${y} 300 ${y}" fill="none" stroke="currentColor" stroke-opacity=".4"/><path d="M400 ${y}C470 ${y} 480 250 540 250" fill="none" stroke="${A}" stroke-dasharray="4 6" class="flow"/>`; }).join("");
    return wrap(`<rect x="40" y="226" width="140" height="48" fill="none" stroke="currentColor" stroke-opacity=".7"/>${T(52, 255, "https://…")}${sig}<path d="M580 190L650 215V270C650 315 620 335 580 350C540 335 510 315 510 270V215Z" fill="${A}" fill-opacity=".14" stroke="${A}" stroke-width="3"/><path d="M552 262L572 282L610 238" fill="none" stroke="${A}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${T(520, 396, "CHECK BEFORE YOU CLICK")}`, "Wayfind link-check artwork");
  },
  cluster() {
    const grp = [[200, 190, 0], [520, 160, 1], [380, 360, 2]], dots = [];
    grp.forEach(([cx, cy, g]) => { for (let i = 0; i < 9; i++) { const a = i * 2.4 + g, r = 20 + ((i * 17) % 52); dots.push(`<circle cx="${cx + Math.cos(a) * r}" cy="${cy + Math.sin(a) * r}" r="${i === 0 ? 9 : 6}" fill="${g === 0 ? A : "currentColor"}" fill-opacity="${g === 2 ? 0.35 : g === 1 ? 0.7 : 1}"/>`); } dots.push(`<circle cx="${cx}" cy="${cy}" r="92" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 7"/>`); });
    return wrap(`<path d="M200 190L520 160L380 360Z" fill="none" stroke="${A}" stroke-opacity=".5" stroke-dasharray="4 8" class="flow"/>${dots.join("")}${T(40, 60, "NLP · BALANCED TEAMS")}`, "Team Maker clustering artwork");
  },
  gauge() {
    const ticks = Array.from({ length: 21 }, (_, i) => { const a = Math.PI + (i / 20) * Math.PI, r1 = 190, r2 = i % 5 ? 175 : 160; return `<path d="M${400 + r1 * Math.cos(a)} ${340 + r1 * Math.sin(a)}L${400 + r2 * Math.cos(a)} ${340 + r2 * Math.sin(a)}" stroke="currentColor" stroke-opacity="${i % 5 ? 0.35 : 0.8}" stroke-width="2"/>`; }).join("");
    return wrap(`<path d="M210 340A190 190 0 0 1 590 340" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="14"/><path d="M210 340A190 190 0 0 1 485 172" fill="none" stroke="${A}" stroke-width="14" stroke-linecap="round"/>${ticks}<g class="needle" style="transform-origin:400px 340px"><path d="M400 340L400 190" stroke="${A}" stroke-width="4" stroke-linecap="round"/></g><circle cx="400" cy="340" r="14" fill="${A}"/>${T(330, 410, "23 INPUTS → ESTIMATE")}`, "Used-car price gauge artwork");
  },
  bars() {
    const v = [0.4, 0.62, 0.5, 0.8, 0.55, 0.9, 0.45, 0.7, 0.6, 0.35];
    const bars = v.map((h, i) => `<rect x="${90 + i * 62}" y="${400 - h * 280}" width="38" height="${h * 280}" fill="${i === 5 ? A : "currentColor"}" fill-opacity="${i === 5 ? 1 : 0.28}" class="bar" style="animation-delay:${i * 0.08}s"/>`).join("");
    return wrap(`${bars}<path d="M90 330L152 290L214 320L276 230L338 280L400 190L462 270L524 220L586 240L648 160" fill="none" stroke="${A}" stroke-width="3"/>${T(90, 60, "ACCIDENT DATA · DASHBOARD")}<path d="M70 400H730" stroke="currentColor" stroke-opacity=".4"/>`, "Traffic accident dashboard artwork");
  },
};
export const artFor = (p) => (ART[p.art] || ART.orbit)();
