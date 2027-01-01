# Shubham Banerjee — Cinematic Developer Portfolio 3.0

Vite (vanilla ES modules) frontend + serverless API.
GSAP + ScrollTrigger + SplitText · Lenis · Matter.js · Three.js · Anthropic (SHUBHAM AI) · Resend (contact form).

## What is where
| Path | Purpose |
|---|---|
| `src/data.js` | **Single source of truth** (profile, projects, experience, certificates). Renders the site AND feeds the AI knowledge base. Edit facts here only. |
| `src/modules/*` | One module per feature: `loader`, `hero`, `hero-gl` (Three.js), `scenes` (all scroll animation), `rope` (pull-cord theme switch), `physics` (Matter.js), `content`, `chat`, `contact`, `nav`, `smooth` |
| `src/styles/*` | `base.css` (tokens, nav, AI, dialogs), `sections.css`, `art.css` |
| `api/chat.js` | Streaming LLM endpoint (SSE). Key stays server-side. |
| `api/contact.js` | Contact form → Resend. |
| `server.js` | Standalone Node host for the same API (+ serves `dist/`). Use for local API dev or non-Vercel backends. |
| `public/` | Resume PDF, all 16 certificates (jpg/pdf/thumbs), images, `screens/manifest.json` |
| `scripts/test-api.mjs` | API tests with mocked Anthropic + Resend |

## Local setup
```bash
npm install
cp .env.example .env      # fill in keys (see below)
npm run api               # terminal 1: API on http://localhost:8787
npm run dev               # terminal 2: site on http://localhost:5173 (proxies /api)
```
Without keys the site still works: the AI answers portfolio questions offline from `data.js` and the contact form shows an honest error with a mailto fallback (it never fakes success).

Try the UI without keys: `node scripts/mock-upstreams.mjs` then run `npm run api` with `ANTHROPIC_API_URL=http://localhost:9911/anthropic RESEND_API_URL=http://localhost:9911/resend ANTHROPIC_API_KEY=x RESEND_API_KEY=x`.

## Keys
- **Anthropic**: create a key at console.anthropic.com → `ANTHROPIC_API_KEY`. Model via `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`).
- **Resend**: create a key at resend.com → `RESEND_API_KEY`. With the default sender `onboarding@resend.dev`, Resend only delivers to **the email of your Resend account**, so either sign up with the address in `CONTACT_TO`, or verify a domain in Resend and set `CONTACT_FROM="Portfolio <hello@yourdomain>"`.
- Optional **Upstash Redis** (`UPSTASH_REDIS_REST_URL/TOKEN`) for rate limits shared across serverless instances (otherwise per-instance memory).

## Production build / test
```bash
npm run build      # outputs dist/
npm run preview    # preview build
npm run test:api   # 20 API tests (mocked upstreams, no keys needed)
npm start          # serve dist/ + API from one Node process
```

## Deploy on Vercel (frontend + API together — recommended)
1. Push this folder to GitHub.
2. vercel.com → Add New Project → import the repo. Framework: *Other/Vite*; build `npm run build`, output `dist` (already in `vercel.json`).
3. Settings → Environment Variables: add `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `CONTACT_TO`, (`CONTACT_FROM`, `ANTHROPIC_MODEL` optional). Redeploy.
4. Open `https://<your-site>/api/chat` in a browser: `POST only` confirms the function is live. Send a message from the contact form and check your inbox.

`vercel.json` also sets a strict Content-Security-Policy, caching and security headers, and `maxDuration` 60s for streaming.

## Deploy the backend separately (Render / Railway / Fly / VPS)
1. New Web Service from the repo. Build: `npm install`. Start: `npm start`. Add the env vars above.
2. Set `ALLOWED_ORIGIN=https://your-frontend-domain` on the backend.
3. On the frontend host (static), proxy `/api/*` to the backend (Vercel rewrite: `{"source":"/api/(.*)","destination":"https://your-backend/api/$1"}`) — no frontend code change needed.

## Adding real project screenshots
Drop `cosmos.webp` etc. into `public/screens/` and list them in `public/screens/manifest.json`, e.g. `{"cosmos":"cosmos.webp"}` (keys = project ids in `data.js`). They replace the generated artwork in the case studies automatically.

## Notes
- Certificates: four featured ones are flagged with `f:` in `src/data.js`; add a `verify: "https://…"` to any certificate to show a "Verify online" button.
- Cursor: the system cursor is used everywhere (no custom cursor).
- `prefers-reduced-motion` disables Lenis, pinned/scrubbed scenes, the loader sequence and the Three.js animation loop.
