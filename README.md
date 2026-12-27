# Karnajeet Gosavi — Portfolio

<p align="center">
  <strong>An interactive portfolio for software engineering, full-stack systems, and research-led projects.</strong><br />
  A scroll-driven React site set on Renaissance paintings, with a contact form backed by PostgreSQL.
</p>

<p align="center">
  <a href="https://kg290.runs-on.dev/"><img src="https://img.shields.io/badge/live_portfolio-visit-111111?style=flat-square" alt="Live portfolio" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111111" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/GSAP-ScrollTrigger-0AE448?style=flat-square" alt="GSAP ScrollTrigger" />
</p>

## Overview

One long page, in chapters. Each chapter has its own public-domain painting behind it. As a chapter scrolls in, its painting appears as a line drawing over the last one, and then its colour opens from the centre.

| Chapter | What it shows |
| --- | --- |
| Hero | Headline, résumé downloads (AI/ML, Full Stack, Security and Systems), GitHub and LinkedIn |
| About | Short statement and portrait |
| GitHub activity | Recent public contributions, filters, repository and pull request links, and the contribution snake |
| Experience | Interactive timeline with expandable entries for the Syngenta internship, merged open-source fixes and Amazon ML School |
| Projects | Eight visual previews that open project details on click, tap, Enter or Space |
| Tech Stack | Skills grouped by area, plus a scrolling strip of logos |
| Achievements | Hackathon results with photo slideshows, certifications and publications |
| Contact | Validated contact form, email, GitHub and LinkedIn |

### Projects shown

| Project | Focus |
| --- | --- |
| [Little Borough](https://github.com/kg290/little-borough) | [Playable pixel-art Pune](https://little-borough-bice.vercel.app/) with street exploration, transit and a Baner guide |
| [CrowdCompute](https://github.com/kg290/CrowdCompute) | [Render a 3D scene together](https://crowdcompute.vercel.app/) across browsers and watch the image fill in tile by tile |
| [Diffwren](https://github.com/kg290/diffwren) | Review a patch before opening a pull request and reproduce regressions missed by tests |
| [InvoX Invoice Financing Platform](https://github.com/kg290/invox-invoice-financing-platform) | Next.js, FastAPI, Razorpay, OCR intake |
| [Honey Proxy Deception Firewall](https://github.com/kg290/honey-proxy-deception-firewall) | Flask proxy, honeypot routing, live SOC dashboard |
| [Anti-Fingerprint Instruction Shuffler](https://github.com/kg290/anti-fingerprint-instruction-shuffler) | C++17 compiler backend, IR diversification, equivalence checks |
| [Whistlechain](https://github.com/kg290/Whistlechain) | Algorand, encrypted evidence, commit-reveal verification |
| [Offroad Semantic Scene Segmentation](https://github.com/kg290/Offroad-Semantic-Scene-Segmentation) | DeepLabV3+, ResNet-101, PyTorch |

The gallery scrolls with the page. Selecting a project opens a dialog with the problem, approach, outcome, tools and repository. Escape or Close returns to the same exhibit. The electric outline follows the active exhibit, with a static outline when motion is reduced or WebGL is unavailable.

The featured image is a Little Borough gameplay capture at Balewadi High Street. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). CrowdCompute shows its [teapot model picker](https://github.com/kg290/CrowdCompute/blob/main/docs/home.png). Its [validation report](https://github.com/kg290/CrowdCompute/blob/main/docs/Validation.md#end-to-end-evidence) documents the simulated disconnects. Diffwren shows its [agenda export comparison](https://github.com/kg290/diffwren/blob/main/docs/assets/review-replay-still.png).

Other previews in `public/projects/` show the Honey Proxy traffic dashboard, the original Whistlechain and InvoX interfaces, and Offroad validation output from Team DDOS_ME at Hack For Green Bharat using Duality AI data. The InvoX figures are demo data. The AFIS preview displays sample results from its [verification report](https://github.com/kg290/anti-fingerprint-instruction-shuffler/blob/main/document.md#representative-output-equivalence).

### GitHub activity

The browser makes two public GitHub searches for `kg290` on a visit, one for merged pull requests and one for open pull requests ready for review. Each returns up to 12 recently updated results. Recent, Merged and Open filter these results locally and show the latest change from up to four distinct repositories. Dates indicate the last update to a pull request.

No token is required. The browser reuses a complete response for 15 minutes in the same tab. If either request fails or times out after four seconds, the page shows a dated saved result or a short list labeled “Selected contributions”. An empty search has its own message.

The contribution animation loads separately from the GitHub profile. If the image is unavailable, a link to the profile takes its place.

## How it works

```text
Browser ── static files ──▶ Vercel or Cloudflare (dist/)
   │
   └── POST /api/contact ──▶ api/contact.js ──▶ PostgreSQL (contact_submissions)
                                   └──────────▶ Resend (email alert, optional)
```

| Piece | Role |
| --- | --- |
| `src/App.jsx` | Page sections and project content |
| `src/githubActivity.js` | Public pull request searches, session cache, fallback data and filtering |
| `src/useCinematics.js` | Scroll and pointer motion: GSAP ScrollTrigger and Lenis smooth scroll. It respects `prefers-reduced-motion` and goes lighter on slow machines |
| `src/components/` | GitHub activity, Experience timeline, project and hackathon galleries, contact form and React Bits effects |
| `src/contactValidation.js` | Shared form and API validation |
| `api/contact.js` | Contact endpoint: validation, honeypot, a rate limit of 5 messages per IP in 10 minutes, storage and an email alert |
| `worker/index.js` | Cloudflare Worker: serves `dist/` and runs the same contact handler |

## Getting started

Needs Node.js 20 or newer.

```bash
git clone https://github.com/kg290/portfolio.git
cd portfolio
npm ci
npm run dev       # frontend only, at http://localhost:5173
npm run lint
npm test          # contact, Worker and GitHub activity tests, no network or database needed
npm run build
npm run preview   # serve the production build locally
```

To run the contact endpoint locally, use `vercel dev` or `npx wrangler dev` with the variables below.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `POSTGRES_URL` (or `DATABASE_URL`, `DATABASE_POSTGRES_URL`) | Yes | PostgreSQL connection string. The table is created on first use |
| `RESEND_API_KEY` | No | Turns on an email for each message |
| `CONTACT_NOTIFY_EMAIL` | No | Where that email goes |
| `CONTACT_FROM_EMAIL` | No | Sender address; defaults to Resend's onboarding sender |

Keep these in the host's environment settings, never in the repo.

## Contact API

`POST /api/contact` with JSON:

```json
{ "name": "Your name", "email": "you@example.com", "message": "At least 10 characters" }
```

After trimming whitespace, names must be 2–140 characters, email addresses up to 190 characters and messages 10–4,000 characters. The form preserves the draft until the server confirms success.

| Response | When |
| --- | --- |
| `200` | Saved (or silently dropped, if the hidden honeypot field was filled) |
| `400` | Name, email or message is invalid |
| `405` | Not a POST |
| `429` | More than 5 messages from one IP in 10 minutes |
| `500` | Database not configured or unreachable |

## Deployment

The site deploys to two hosts from the same build:

- **Vercel:** `vercel.json` sets the build to `npm ci` and `npm run build`, with output in `dist/`. Files in `api/` become serverless functions.
- **Cloudflare:** `wrangler.jsonc` serves `dist/` and sends `/api/*` to `worker/index.js`. Deploy with `npm run build && npx wrangler deploy`.

Set the environment variables on each host. Vercel Analytics loads only when the build environment sets `VERCEL=1`.

## Credits

The paintings are public domain, from Wikimedia Commons. The footer of the site credits each one.

## Live links

- [Live portfolio](https://kg290.runs-on.dev/)
- [GitHub profile](https://github.com/kg290)
- [LinkedIn](https://www.linkedin.com/in/karnajeet-gosavi)
