/*
 * SINGLE SOURCE OF TRUTH for facts about Shubham Banerjee.
 * Pure ES module (no DOM access) so it is imported by the browser bundle AND by the
 * serverless API (api/chat.js builds the AI knowledge base from it), so the page and the
 * assistant can never disagree. Facts come from Shubham_Banerjee_Resume.pdf, the previous
 * portfolios and the certificate files. Nothing here is invented: where a detail is unknown it is
 * left out rather than guessed.
 */

export const PROFILE = {
  name: "Shubham Banerjee",
  email: "aec.cse.2024shubhambanerjee@gmail.com", // always rendered lowercase
  phone: "+91 7047848071",
  phoneDisplay: "+91 70478 48071",
  github: "https://github.com/Shubham-Banerjee-2006",
  linkedin: "https://www.linkedin.com/in/shubham-banerjee-4593b6329/",
  resume: "/Shubham_Banerjee_Resume.pdf",
  location: "Asansol, West Bengal, India",
  college: "Asansol Engineering College",
  degree: "B.Tech in Computer Science and Engineering",
  years: "2024 – 2028",
  graduation: 2028,
  cgpa: "8.46 / 10",
  classXII: "81%",
  classX: "79%",
};

export const ROLES = [
  "Software Developer",
  "Machine Learning Developer",
  "Data Analyst",
  "AI Engineer",
  "Full-Stack Developer",
];

export const INTERESTS = ["Machine learning", "Applied AI", "Data analytics", "Full-stack development", "Explainable models", "Open source"];

/* Group order = order of the cards in the Tech Stack section. */
export const SKILLS = [
  { group: "Languages", c: "#ff5a2c", items: ["Python", "C", "C++", "Java", "JavaScript", "TypeScript", "SQL"] },
  { group: "Frontend", c: "#f4b64d", items: ["React", "Next.js", "HTML", "CSS", "Tailwind CSS", "Bootstrap", "Vite", "Recharts"] },
  { group: "Backend and APIs", c: "#e9787a", items: ["Node.js", "Express", "FastAPI", "Flask", "REST APIs"] },
  { group: "Databases", c: "#35c9a5", items: ["MySQL", "PostgreSQL", "MongoDB", "SQLite", "SQLAlchemy"] },
  { group: "Machine learning and data", c: "#a77bff", items: ["Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Power BI", "SHAP", "NLP", "TF-IDF", "Sentiment analysis"] },
  { group: "AI", c: "#ff4d9d", items: ["Generative AI", "Agentic AI", "Azure AI", "Responsible AI"] },
  { group: "Testing and security", c: "#7bd05a", items: ["pytest", "Vitest", "Playwright", "JWT", "Argon2id", "CSRF protection", "Rate limiting", "Helmet"] },
  { group: "DevOps and tools", c: "#4f9dff", items: ["Git", "GitHub", "GitHub Actions", "Docker", "Kubernetes", "Vercel", "Render", "Jupyter Notebook"] },
  { group: "Computer science", c: "#c8b98a", items: ["Data structures and algorithms", "Problem solving", "Debugging"] },
];

/* Technologies shown as draggable bodies in the playground. */
export const PLAYGROUND = [
  "Python", "C", "C++", "JavaScript", "React", "HTML", "CSS", "FastAPI", "Flask",
  "MySQL", "PostgreSQL", "Scikit-learn", "Pandas", "NumPy", "Power BI", "Git", "GitHub",
  "Java", "TypeScript", "Next.js", "Node.js", "MongoDB", "Docker",
  "SQL", "Express", "Tailwind CSS", "Bootstrap", "Vite", "SQLite", "Matplotlib", "Kubernetes",
  "Vercel", "Render", "GitHub Actions", "pytest", "Vitest", "Playwright",
];

/*
 * Case studies. Every sentence is derived from the resume / project summaries.
 * `links` are only ones that exist. `contribution` is only set where the resume states it.
 */
export const PROJECTS = [
  {
    id: "cosmos",
    details: ["Accepts logs, sensor exports, spreadsheets, PDF reports, witness statements, photos and CCTV footage.", "Every observed fact points to its source: file, line, page, row or video timestamp.", "Observed and inferred facts are kept separate and marked differently on screen.", "Says there is insufficient evidence instead of guessing, and lists what is missing.", "Includes seven demo incidents and PDF export."],
    n: "01",
    title: "COSMOS",
    tagline: "AI-powered universal root cause investigator",
    tier: "flagship",
    art: "orbit",
    intro:
      "A root cause analysis engine that ingests logs, spreadsheets, PDFs, images and CCTV video, rebuilds the incident timeline and ranks competing explanations of what went wrong.",
    problem:
      "When something fails, the evidence is scattered across very different formats: logs, spreadsheets, documents, photos and video. Reconstructing what happened means reading all of it and trusting none of it blindly.",
    approach:
      "An 8-stage pipeline turns mixed evidence into a single incident timeline, scores competing hypotheses and traces every fact back to the source file it came from. The behaviour is validated on 12 incident scenarios with automated tests.",
    contribution:
      "Built collaboratively with fellow developers: frontend, backend, API integration, testing and deployment.",
    stack: ["Python", "FastAPI", "SQLite", "Next.js", "TypeScript", "Tailwind CSS"],
    facts: [["8", "pipeline stages"], ["12", "validated incident scenarios"], ["5", "evidence formats"]],
    live: "https://cosmos-dj5rard7h-cosmos-418d.vercel.app/",
    code: "https://github.com/Shubham-Banerjee-2006/COSMOS",
  },
  {
    id: "cardioinsight",
    details: ["Four-step assessment with a calibration-checked estimate and SHAP explanations.", "Private history for each user, with PDF and Excel reports.", "Admins see only combined model, usage and system health, never individual health data.", "Tested with 75 backend, 13 frontend and 12 end-to-end tests.", "Educational project: the dataset appears synthetic and the model is not clinically validated. It is not medical advice."],
    n: "02",
    title: "CardioInsight AI",
    tagline: "Heart disease risk prediction and personalised health assessment",
    tier: "flagship",
    art: "pulse",
    intro:
      "A full-stack platform that walks a person through a four-step assessment and returns a calibration-checked heart disease risk estimate, explained with SHAP.",
    problem:
      "A risk score on its own is hard to trust. People need to see which factors drove the estimate, and the estimate needs to be statistically calibrated rather than just plausible.",
    approach:
      "Eight machine-learning model families were compared with 5-fold cross-validation. The chosen model's output is checked for calibration and explained with SHAP, and results can be exported as PDF or Excel reports. Accounts are secured with Argon2id password hashing, JWT in HttpOnly cookies and CSRF protection.",
    contribution:
      "Built the full-stack platform and its tests: pytest, Vitest and Playwright suites run in a GitHub Actions CI pipeline.",
    stack: ["Python", "FastAPI", "React", "Vite", "TypeScript", "Scikit-learn", "SHAP", "SQLAlchemy", "Docker"],
    facts: [["8", "model families compared"], ["5-fold", "cross-validation"], ["3", "test frameworks in CI"]],
    live: "https://cardioinsight-ai.vercel.app/",
    code: "https://github.com/Shubham-Banerjee-2006/CardioInsight-AI",
  },
  {
    id: "whisper",
    details: ["Create a room and share a six-character code, link or QR code.", "Feedback is sorted into general, positive, negative and suggestion, with upvotes.", "Live feed with analytics and sentiment counters.", "Server-side spam and profanity filtering with rate limits.", "The room creator gets a private admin key to delete feedback or close the room."],
    n: "03",
    title: "WHISPER",
    tagline: "Anonymous feedback platform",
    tier: "flagship",
    art: "ripple",
    intro:
      "A no-sign-up feedback platform: create a room, share a code or QR link, collect anonymous responses with upvotes, live analytics and sentiment analysis.",
    problem:
      "People give more honest feedback when they do not have to create an account or put a name to it, but anonymous inputs invite spam and abuse.",
    approach:
      "Rooms are joined by code or QR link with no sign-up. A React dashboard shows live analytics and sentiment, while the REST API is protected with rate limiting, Helmet security headers and server-side spam filtering.",
    contribution: "Built the platform end to end: React client, Express API, analytics and the API hardening.",
    stack: ["React", "Vite", "Node.js", "Express", "Recharts"],
    facts: [["0", "sign-ups needed"], ["QR", "room links"], ["Live", "sentiment analytics"]],
    live: "https://whisper-delta-eight.vercel.app/",
    code: "https://github.com/Shubham-Banerjee-2006/Whisper-Anonymous-Feedback",
  },
  {
    id: "wayfind",
    details: ["Paste a link or scan a QR code to get a risk level with plain-English reasons.", "Each account has its own scan history, dashboard, watchlist, notifications and reports.", "Built with FastAPI, LightGBM, React and TypeScript, plus a Chrome extension.", "Passwords are hashed with Argon2id, with tests that keep users' data separate."],
    code: "https://github.com/Shubham-Banerjee-2006/Wayfind-Phishing-Detector",
    n: "04",
    title: "WAYFIND",
    tagline: "Check a link before you click",
    tier: "more",
    art: "link",
    intro: "A phishing link checker that combines a machine-learning model, brand-impersonation rules and live domain evidence.",
    approach: "Three signals are combined: a machine-learning classifier, rules that catch brand impersonation, and live domain evidence. Accounts keep a private scan history, with a watchlist, reports and alerts.",
    stack: ["Machine learning", "Security", "Web"],
    live: "https://wayfind-phishing-detector.vercel.app",
  },
  {
    id: "team-maker",
    details: ["Participants register skills, role, experience, availability and working style.", "TF-IDF and cosine similarity measure how well interests overlap.", "An optimizer tries many swaps to balance skills, experience and roles.", "Explains each team and suggests a project idea.", "Admin dashboard with CSV import and export."],
    code: "https://github.com/Shubham-Banerjee-2006/ai-hackathon-team-maker",
    n: "05",
    title: "AI Hackathon Team Maker",
    tagline: "NLP-driven team matching",
    tier: "more",
    art: "cluster",
    intro: "Matches participants with NLP to build balanced, complementary hackathon teams in seconds.",
    approach: "Natural-language processing of participant profiles drives the matching so that teams are balanced and complementary.",
    stack: ["NLP", "AI", "Web"],
    live: "https://ai-hackathon-team-maker.vercel.app/",
  },
  {
    id: "autovalue",
    details: ["A Flask API serves the trained model, deployed on Render.", "The website is deployed separately on Vercel.", "The repository includes the training code to retrain the model."],
    code: "https://github.com/Shubham-Banerjee-2006/AutoValue-AI",
    n: "06",
    title: "Used Car Price Prediction",
    tagline: "AutoValue AI, an AI valuation studio",
    tier: "more",
    art: "gauge",
    intro:
      "Used-car price prediction powered by machine learning: enter 23 data points (brand, model, age, kilometres, engine, transmission, ownership, insurance, location and more) and get an instant estimate, with pan-India coverage.",
    approach: "A machine-learning model estimates the price from 23 inputs about the car, its condition and its location.",
    stack: ["Machine learning", "Web"],
    live: "https://autovalue-ai-frontend.vercel.app",
  },
  {
    id: "traffic",
    details: ["Covers road accident data for India from 2022 to 2025.", "Built with Python and Power BI.", "Shows trends, hotspots, causes, severity, and victim and vehicle details."],
    code: "https://github.com/Shubham-Banerjee-2006/Traffic-Accident-Analysis",
    n: "07",
    title: "Traffic Accident Analysis Dashboard",
    tagline: "Data analytics dashboard",
    tier: "more",
    art: "bars",
    intro: "A Power BI dashboard for analysing road traffic accidents in India (2022–2025).",
    approach: "The dashboard covers accident trends and patterns, geographic hotspots, cause and severity analysis, victim and vehicle insights and actionable safety insights.",
    stack: ["Power BI", "Data analytics"],
  },
];

export const EXPERIENCE = [
  {
    org: "RabTech Academy",
    place: "Remote",
    role: "Full Stack Web Development Intern",
    when: "Sep – Oct 2026",
    year: "2026",
    points: [
      "Completed a 30-day internship with six approved practical assignments in full-stack web development.",
      "Built responsive, accessible interfaces and integrated REST APIs using JavaScript.",
      "Finished with a capstone project and a production deployment.",
    ],
  },
  {
    org: "CodeAlpha",
    place: "",
    role: "Frontend Development Intern",
    when: "Dec 2025 – Jan 2026",
    year: "2025",
    points: ["Built web interfaces through assigned implementation tasks.", "Gained hands-on experience in debugging and problem-solving."],
  },
  {
    org: "Independent projects",
    place: "Not a formal employer",
    role: "Collaborative Software Developer",
    when: "2024 – Present",
    year: "2024",
    points: ["Collaborated with fellow developers on COSMOS, covering frontend, backend, API integration, testing and deployment."],
  },
];

export const EDUCATION = {
  school: "Asansol Engineering College",
  place: "West Bengal, India",
  degree: "Bachelor of Technology in Computer Science and Engineering",
  years: "2024 – 2028",
  facts: [["8.46", "CGPA / 10"], ["81%", "Class XII"], ["79%", "Class X"]],
};

export const ACHIEVEMENTS = [
  "NPTEL Elite + Silver in Programming in Java (79%, IIT Kharagpur) and Principles of Management (82%, IIT Roorkee)",
  "Solved 100+ DSA problems on LeetCode",
  "Participated in 5+ hackathons",
];

export const BIO =
  "I am a third-year Computer Science and Engineering student at Asansol Engineering College who likes turning machine learning into software people can actually use. My projects pair a model with a real product around it: an API, a tested pipeline, a secure login, an interface that explains its answer.";

export const AVAILABILITY = "Open to internships and jobs";

/*
 * Certificates. n = file number in /certs (cert-NN.jpg / .pdf), i = issuer group,
 * f = featured on the home page. `verify` is only set when a real verification URL exists
 * (none were supplied, so none are shown).
 */
export const CERTS = [
  { n: 16, i: "NPTEL", t: "Programming in Java", s: "IIT Kharagpur · Elite + Silver · 79%", y: "Jul–Oct 2026", f: "Software development" },
  { n: 10, i: "Programming Hub", t: "Python Certification", s: "Google Developers Launchpad", y: "Dec 2025" },
  { n: 14, i: "Udemy", t: "Complete Python and Machine Learning in Financial Analysis", s: "20.5 hours", y: "Nov 2025", f: "Data analytics and ML" },
  { n: 13, i: "Udemy", t: "Certified Master in Agentic AI: 52-Week Applied Program", s: "School of AI · 31 hours", y: "Nov 2025", f: "AI and machine learning" },
  { n: 9, i: "NPTEL", t: "Principles of Management", s: "IIT Roorkee · Elite + Silver · 82%", y: "Jan–Apr 2026" },
  { n: 4, i: "IBM", t: "Artificial Intelligence Fundamentals", s: "IBM SkillsBuild", y: "Dec 2025" },
  { n: 5, i: "IBM", t: "Getting Started with Generative AI", s: "IBM SkillsBuild", y: "Aug 2026" },
  { n: 7, i: "Microsoft", t: "Introduction to AI in Azure", s: "Microsoft", y: "Dec 2025" },
  { n: 3, i: "Microsoft", t: "GitHub Responsible AI", s: "GitHub · Microsoft", y: "Dec 2025" },
  { n: 2, i: "Nasscom", t: "Gen AI Tools", s: "Nasscom FutureSkills Prime · Participation", y: "Aug 2026" },
  { n: 1, i: "Nasscom", t: "Introduction to Docker and Kubernetes", s: "Nasscom Foundation · thingQbator · Certificate of Excellence", y: "" },
  { n: 12, i: "Udemy", t: "CSS, Bootstrap, JavaScript Web Development Course", s: "Proper Dot Institute · 5 hours", y: "Nov 2025" },
  { n: 15, i: "Udemy", t: "Java Complete Course Using Visual Studio Code", s: "Crunch Coding Institute · 3 hours", y: "Nov 2025" },
  { n: 11, i: "Udemy", t: "Build your Personal Portfolio Website", s: "Mubarek Hossen Kamil", y: "Nov 2025" },
  { n: 8, i: "Programming Hub", t: "JavaScript Certification", s: "Google Developers Launchpad", y: "Dec 2025" },
  { n: 6, i: "IEEE", t: "Technical Quiz, 4th Anniversary", s: "IEEE AEC SBC · Participation", y: "" },
];

export const certFile = (c, ext) => `/certs/cert-${String(c.n).padStart(2, "0")}.${ext}`;
export const certThumb = (c) => `/certs/thumbs/cert-${String(c.n).padStart(2, "0")}.webp`;

/* Plain-text knowledge base for SHUBHAM AI (portfolio-expert mode). */
export function buildKnowledgeBase() {
  const p = PROFILE;
  const proj = PROJECTS.map((x) => {
    const bits = [`${x.n}) ${x.title} - ${x.tagline}.`, x.intro];
    if (x.problem) bits.push("Problem: " + x.problem);
    if (x.approach) bits.push("Approach: " + x.approach);
    if (x.contribution) bits.push("Shubham's contribution: " + x.contribution);
    bits.push("Stack: " + x.stack.join(", ") + ".");
    if (x.live) bits.push("Live demo: " + x.live);
    if (x.code) bits.push("Code: " + x.code);
    if (x.pending) bits.push("(A full write-up for this project is still being added; no further details are available.)");
    return bits.join(" ");
  }).join("\n");
  const exp = EXPERIENCE.map((x) => `- ${x.role}, ${x.org}${x.place ? " (" + x.place + ")" : ""}, ${x.when}. ${x.points.join(" ")}`).join("\n");
  const skills = SKILLS.map((g) => `- ${g.group}: ${g.items.join(", ")}`).join("\n");
  const certs = CERTS.map((c) => `- ${c.i}: ${c.t} (${c.s}${c.y ? ", " + c.y : ""})${c.f ? " [featured: " + c.f + "]" : ""}`).join("\n");
  return `NAME: ${p.name}
LOCATION: ${p.location}
EMAIL: ${p.email.toLowerCase()}
PHONE: ${p.phone}
GITHUB: ${p.github}
LINKEDIN: ${p.linkedin}
RESUME: downloadable PDF on the site (${p.resume})
AVAILABILITY: ${AVAILABILITY}.

ROLE: Computer Science and Engineering undergraduate (B.Tech ${p.years}) at ${p.college}, in his third year. Interests: ${INTERESTS.join(", ")}.
TARGET ROLES: ${ROLES.join(", ")}.
SUMMARY: CSE undergraduate seeking opportunities in data science, machine learning and full-stack software development. Skilled in Python, Scikit-learn, Pandas, React and Node.js, with hands-on projects in machine learning, REST APIs and web applications.

EDUCATION: ${p.degree}, ${p.college}, West Bengal (${p.years}). CGPA ${p.cgpa}. Class XII: ${p.classXII}. Class X: ${p.classX}.

SKILLS:
${skills}

PROJECTS (${PROJECTS.length}; the first three are flagship case studies):
${proj}

EXPERIENCE:
${exp}

CERTIFICATIONS (${CERTS.length} certificates, all viewable on the site):
${certs}

ACHIEVEMENTS:
${ACHIEVEMENTS.map((a) => "- " + a).join("\n")}`;
}
