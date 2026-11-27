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
| About | Short statement, portrait, and the GitHub contribution snake |
| In numbers | CGPA, merged open-source PRs, papers and hackathon wins, played as a pinned sequence |
| Experience | Syngenta internship, open-source work and Amazon ML School, on a timeline |
| Projects | A pinned index: scrolling steps through the project panes |
| Tech Stack | Skills grouped by area, plus a scrolling strip of logos |
| Achievements | Hackathon results with photo slideshows, certifications and publications |
| Contact | Validated contact form, email, GitHub and LinkedIn |

### Projects shown

| Project | Focus |
| --- | --- |
| Honey Proxy Deception Firewall | Flask proxy, honeypot routing, live SOC dashboard |
| Whistlechain | Algorand, encrypted evidence, commit-reveal verification |
| InvoX Invoice Financing Platform | Next.js, FastAPI, Razorpay, OCR intake |
| Anti-Fingerprint Instruction Shuffler | C++17 compiler backend, IR diversification, equivalence checks |
| Offroad Semantic Scene Segmentation | DeepLabV3+, ResNet-101, PyTorch |

## How it works

```text
Browser ── static files ──▶ Vercel or Cloudflare (dist/)
   │
   └── POST /api/contact ──▶ api/contact.js ──▶ PostgreSQL (contact_submissions)
                                   └──────────▶ Resend (email alert, optional)
```

| Piece | Role |
| --- | --- |
| `src/App.jsx` | All page content and markup |
| `src/useCinematics.js` | Scroll and pointer motion: GSAP ScrollTrigger and Lenis smooth scroll. It respects `prefers-reduced-motion` and goes lighter on slow machines |
| `src/components/` | The contact form, the hackathon gallery, and React Bits effects copied in as source (ClickSpark, ElectricBorder, GlareHover, SpotlightCard) |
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
npm test          # contact endpoint tests, no database needed
npm run build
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

Set the environment variables on each host.

## Credits

The paintings are public domain, from Wikimedia Commons. The footer of the site credits each one.

## Live links

- [Live portfolio](https://kg290.runs-on.dev/)
- [GitHub profile](https://github.com/kg290)
- [LinkedIn](https://www.linkedin.com/in/karnajeet-gosavi)
