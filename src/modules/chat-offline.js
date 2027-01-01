import { PROFILE, PROJECTS, SKILLS, EXPERIENCE, CERTS, ACHIEVEMENTS, EDUCATION, AVAILABILITY, ROLES } from "../data.js";

/* Offline answers for portfolio questions, built from the same data the site renders.
   Used ONLY as a fallback when the live AI service is unreachable. Returns null if the question is not about Shubham. */
const has = (q, ...w) => w.some((x) => q.includes(x));
const link = (u) => `[${u.replace(/^https?:\/\//, "").replace(/\/$/, "")}](${u})`;
export function offlineAnswer(question) {
  const q = question.toLowerCase();
  const email = PROFILE.email.toLowerCase();
  const proj = PROJECTS.find((p) => q.includes(p.title.toLowerCase().split(" ")[0]) || q.includes(p.id) || (p.id === "autovalue" && has(q, "car", "price")) || (p.id === "team-maker" && has(q, "team", "hackathon team")) || (p.id === "traffic" && has(q, "traffic", "accident")));
  if (proj) return `**${proj.title}** — ${proj.tagline}.\n\n${proj.intro}\n\n${proj.approach ? "**Approach:** " + proj.approach + "\n\n" : ""}**Stack:** ${proj.stack.join(", ")}\n${proj.live ? "\n- Live: " + link(proj.live) : ""}${proj.code ? "\n- Code: " + link(proj.code) : ""}`;
  if (has(q, "project", "built", "build", "portfolio", "work")) return "Shubham's projects:\n\n" + PROJECTS.map((p) => `- **${p.title}** — ${p.tagline}`).join("\n") + "\n\nAsk about any of them for details.";
  if (has(q, "skill", "stack", "tech", "language", "tools", "know")) return "**Skills**\n\n" + SKILLS.map((g) => `- **${g.group}:** ${g.items.join(", ")}`).join("\n");
  if (has(q, "experience", "intern", "job", "work history", "codealpha", "rabtech")) return "**Experience**\n\n" + EXPERIENCE.map((x) => `- **${x.role}**, ${x.org} (${x.when})`).join("\n");
  if (has(q, "certif", "course", "nptel", "ibm", "udemy")) return `Shubham holds **${CERTS.length} certificates**, all viewable in the Certificates section (four featured, the rest in the archive). Highlights:\n\n` + CERTS.slice(0, 6).map((c) => `- ${c.t} — ${c.i}`).join("\n");
  if (has(q, "educat", "college", "study", "degree", "cgpa", "university", "marks")) return `**${PROFILE.degree}**, ${EDUCATION.school} (${PROFILE.years}). CGPA ${PROFILE.cgpa}, Class XII ${PROFILE.classXII}, Class X ${PROFILE.classX}.`;
  if (has(q, "contact", "email", "reach", "hire", "linkedin", "github", "phone")) return `- Email: [${email}](mailto:${email})\n- GitHub: ${link(PROFILE.github)}\n- LinkedIn: ${link(PROFILE.linkedin)}\n\n${AVAILABILITY}.`;
  if (has(q, "resume", "cv")) return "You can download the resume from the **Resume** button on the home page or the Contact section.";
  if (has(q, "achiev", "leetcode", "hackathon", "award")) return "**Achievements**\n\n" + ACHIEVEMENTS.map((a) => `- ${a}`).join("\n");
  if (has(q, "who", "about", "shubham", "introduce", "summary", "tell me")) return `**Shubham Banerjee** is a Computer Science and Engineering student at ${PROFILE.college} (${PROFILE.years}), building full-stack and machine learning products. Target roles: ${ROLES.join(", ")}. ${AVAILABILITY}.`;
  return null;
}
