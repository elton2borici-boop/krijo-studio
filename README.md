# Krijo Studio

Albanian-first marketing site for a web development, hosting, and maintenance studio — a single-page Next.js application with a SQLite-backed contact pipeline.

New to the code? Start with **[CODE_TOUR.md](CODE_TOUR.md)**: a guided walkthrough of which files to read, in what order.

## Overview

Krijo Studio is the public site of a small digital studio in Tirana. It presents the studio's services, pricing packages, selected work, and process in Albanian, and collects project inquiries through a contact form. Submissions are validated, rate-limited, and stored in a local SQLite database, then reviewed through a Basic-Auth-protected admin dashboard.

The site runs from a single Node.js process and a single database file. No CMS or hosted database is required. Email and Telegram lead notifications are optional.

## Features

- Single-page layout: Hero, Format picker (with enlargeable example sites), Pricing, Services, Process, FAQ, Contact
- Interactive koi pond with a static fallback, click-to-feed, reduced-speed swimming and a pause control
- Pricing choices carried into the contact form, with Zod validation, a spam honeypot and limits per 10 minutes (3 per browser, 30 per IP)
- Submissions persisted to SQLite via `better-sqlite3` (synchronous, zero-config)
- Admin dashboard at `/admin` and JSON listing at `/api/contacts`, both behind Basic Auth in production
- Dark design system with a separate navy palette for feature sections
- Accessibility: skip link, visible focus states, reduced-motion support, labelled landmarks, native `<details>` FAQ
- Albanian (`sq`) locale throughout, including metadata and Open Graph tags

## Tech stack

| Layer      | Technology                                              |
| ---------- | ------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack)                      |
| UI         | React 19, TypeScript 5                                  |
| Styling    | Tailwind CSS v4, design tokens in `src/app/globals.css` |
| Fonts      | Sora (display), DM Sans (text) via `next/font`          |
| Validation | Zod 4                                                   |
| Storage    | SQLite via `better-sqlite3`                             |

## Architecture

```
Browser
  │
  ├─ GET /              → Server-rendered single page with client components
  │                       for the interactive sections
  │
  ├─ POST /api/contact  → Route handler: Zod validation → honeypot check
  │                       → browser and IP limits → INSERT into SQLite
  │
  ├─ GET /admin         ┐ Basic Auth gate (src/proxy.ts, production only)
  └─ GET /api/contacts  ┘ → read from SQLite
                              │
                              ▼
                        data/krijo.db (WAL mode, auto-created)
```

The database layer (`src/lib/db.ts`) opens a single shared connection on the first query (never at build time), creates the schema then, and exposes four typed functions: `insertContact`, `listContacts`, and `countContactsSinceByIp` / `countContactsSinceByToken` (used by the rate limiter). There is no ORM and no migration tooling — the schema is one table.

`src/proxy.ts` is the Next.js 16 proxy file (the renamed `middleware` convention). It enforces Basic Auth for `/admin` and `/api/contacts` in production and is a no-op in development.

## Project structure

```
src/
├─ app/
│  ├─ api/contact/route.ts     # POST — validate and store a submission
│  ├─ api/contacts/route.ts    # GET  — list submissions (Basic Auth in prod)
│  ├─ admin/page.tsx           # Server-rendered submissions dashboard
│  ├─ privatesia/page.tsx      # Privacy policy
│  ├─ layout.tsx               # Fonts, metadata, structured data, skip link
│  ├─ page.tsx                 # Homepage section composition
│  └─ globals.css              # Design tokens and shared CSS
├─ components/
│  ├─ layout/                  # Navbar, Footer, Logo, MotionLayer
│  ├─ sections/                # Hero, HeroCreature, koi/, Format, WorkCard, SiteMocks,
│  │                           # Pricing, Services, Process, Faq, Contact, ContactForm
│  └─ ui/                      # Button, Section, SectionHeading, EdgeFade, Container,
│                              # CheckIcon, SocialIcons
├─ content/                    # All page copy as typed data (packages, formats, …)
├─ lib/
│  ├─ db.ts                    # SQLite connection, schema, typed queries
│  ├─ notify.ts                # Optional email (Resend) / Telegram lead alerts
│  ├─ site.ts                  # Business identity (name, email, phone, socials)
│  ├─ structured-data.ts       # JSON-LD for local search
│  └─ utils.ts                 # cn() class-merge helper
└─ proxy.ts                    # Basic Auth gate for the admin area
data/                          # SQLite files (gitignored, auto-created)
public/images/                 # Local photography, pond and koi textures
```

## Getting started

Prerequisites: Node.js 22.6+ and npm (the tests use Node's TypeScript support).

```bash
git clone <repository-url>
cd krijo-studio
npm install
cp .env.example .env.local   # optional in development
npm run dev
```

The site is available at `http://localhost:3000`. The database file is created automatically on the first contact submission. After the initial `npm install` (and the first build, which caches Google Fonts), the project runs fully offline.

Production:

```bash
npm run build
npm start
```

## Environment variables

| Variable         | Required               | Default  | Description                                                                                       |
| ---------------- | ---------------------- | -------- | ------------------------------------------------------------------------------------------------- |
| `ADMIN_USER`     | Production only        | —        | Basic Auth username for `/admin` and `/api/contacts`. If unset in production, the admin area returns `503`. |
| `ADMIN_PASSWORD` | Production only        | —        | Basic Auth password. Same fail-closed behavior as `ADMIN_USER`.                                    |
| `DATA_DIR`       | No                     | `./data` | Directory for the SQLite database file. Point at a persistent volume in production.               |

See [.env.example](.env.example) for a ready-to-copy template. In development the admin area is open on localhost and the auth variables are ignored.

## API reference

### `POST /api/contact`

Stores a contact submission.

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Arben Hoxha",
    "email": "arben@biznesi.al",
    "phone": "+355 69 000 0000",
    "business": "Aroma Café",
    "package": "faqja-plus-domain",
    "message": "Dua të ndërtoj një faqe për kafenenë time."
  }'
```

| Field      | Type   | Rules                                                                          |
| ---------- | ------ | ------------------------------------------------------------------------------ |
| `name`     | string | Required, 2–120 characters                                                     |
| `email`    | string | Required, valid email, ≤ 254 characters (normalized to lowercase)              |
| `phone`    | string | Optional, ≤ 40 characters                                                      |
| `business` | string | Optional, ≤ 120 characters                                                     |
| `package`  | enum   | Optional: `vetem-faqja` · `faqja-plus-domain` · `mirembajtje` · `premium` · `tjeter` |
| `message`  | string | Required, 10–4000 characters                                                   |
| `website`  | string | Honeypot — must be left empty by real clients                                  |

Responses: `201` created (`{ "ok": true, "id": n }`), `400` malformed JSON, `422` validation error (Albanian message in `error`), `429` rate-limited, `500` storage failure (generic message, no internals leaked).

### `GET /api/contacts`

Lists submissions, newest first. Basic Auth in production.

```bash
curl -u "$ADMIN_USER:$ADMIN_PASSWORD" "https://example.com/api/contacts?limit=50"
```

| Parameter | Type | Default | Notes        |
| --------- | ---- | ------- | ------------ |
| `limit`   | int  | 200     | Clamped 1–500; invalid values fall back to the default |

Responses: `200` (`{ "ok": true, "count": n, "contacts": [...] }`), `401` missing/wrong credentials, `503` credentials not configured on the server.

## Admin access

There is a single auth mechanism: **HTTP Basic Auth, enforced by [src/proxy.ts](src/proxy.ts) in production** for both the `/admin` dashboard and `GET /api/contacts`.

- Set `ADMIN_USER` and `ADMIN_PASSWORD` in the production environment.
- Visit `/admin` and enter the credentials at the browser prompt, or pass them with `curl -u` for the API.
- If either variable is missing in production, the admin area responds with `503` — it never falls back to default credentials.
- In development (`npm run dev`), the gate is bypassed so the dashboard is directly accessible on localhost.

## Deployment notes

- **SQLite persistence** — the database lives on the filesystem (`DATA_DIR`, default `./data`). Deploy to a host with a persistent disk (VPS, Fly.io volume, Railway volume). Serverless platforms without persistent storage will silently lose submissions between invocations.
- **Native module** — `better-sqlite3` compiles a native binding; run `npm install` on the same OS/architecture as production, and note it is declared in `serverExternalPackages` in [next.config.ts](next.config.ts).
- **Fonts** — Google Fonts are downloaded at build time and cached by `next/font`. Build once with network access; subsequent offline builds reuse the cache.
- **Reverse proxies** — the rate limiter reads `x-forwarded-for`; make sure your proxy sets it accurately, otherwise all traffic appears to share one IP.

## Development

- `npm run dev` — dev server with HMR (Turbopack)
- `npm run lint` — ESLint (`eslint-config-next` core-web-vitals + TypeScript)
- `npm test` — run the koi motion, visibility and feeding tests
- `npm run build` / `npm start` — production build and serve

Where to edit common things:

- **Copy** (all Albanian): `src/content/` — one typed module per section
- **Packages and prices**: [src/content/packages.ts](src/content/packages.ts) is the single source of truth. The pricing cards, contact-form options, API validation, lead notifications and JSON-LD all read from it
- **Business details** (email, phone, address, socials): [src/lib/site.ts](src/lib/site.ts)
- **Design tokens** (colours, fonts, radius, shadows): the top of [globals.css](src/app/globals.css)
- **Koi**: [swim.ts](src/components/sections/koi/swim.ts) simulates the spine in CSS pixels. [render.ts](src/components/sections/koi/render.ts) bends a textured mesh along it. The two transparent WebPs face left, with the spine along the horizontal centre. Keep that orientation when replacing them: they also provide the initial and no-WebGL poses.

### Design system

- **Colour**: use semantic tokens (`canvas`, `surface`, `fg`, `fg-muted`, `hairline`, `accent`, `accent-fill`, `danger`, …). The pond artwork and illustrative mini-sites have their own palettes.
- **Type**: Sora (`font-display`) for headings, DM Sans for everything else; Tailwind's default size scale (`text-xs` … `text-7xl`).
- **Shape and depth**: `rounded-control` (buttons, inputs), `rounded-card` (cards, panels), `shadow-card` / `shadow-raised` / `shadow-overlay`.
- **Building blocks**: wrap a homepage section in `<Section>`, head it with `<SectionHeading>`, and use `<Button>` / `<ButtonLink>` for actions and the `card` class for panels.
- **Motion**: the koi swim slowly without following pointer movement under `prefers-reduced-motion`. The scene stops offscreen, in a hidden tab or when paused. Three.js loads on idle, independently of the hero copy and fallback images.

Conventions: Server Components by default; `"use client"` only where state or browser APIs are needed. Class names are merged with the `cn()` helper.

## Security

Implemented:

- Zod validation on all contact input; field sizes capped; unknown packages rejected
- Honeypot field that silently swallows bot submissions (indistinguishable response)
- Browser and IP rate limits derived from stored rows, with a 30-day `krijo_ct` browser cookie
- Basic Auth (constant-time credential comparison) for the admin area in production, failing closed when unconfigured
- Generic error responses — no stack traces or internal paths leak to clients
- Database files and env files are gitignored

Known limitations, acceptable at this scale:

- Rate limiting trusts `x-forwarded-for` and resets if the database is emptied
- Basic Auth has no lockout or audit trail; use long random credentials and HTTPS
- Submissions store IP and user-agent for spam triage — disclose this in the privacy policy
- The admin area is intentionally open in local development

## License

MIT — see [LICENSE](LICENSE). Use it freely as a starting point for your own studio site.
