# Trackr

A full-stack job application tracker with AI-powered tools, Gmail sync, a landing page, Google OAuth, and a React Native mobile app.

**Live site:** [trackr.saiteja.cloud](https://trackr.saiteja.cloud)  
**Repository:** [github.com/manikantasaiteja/tracker-website](https://github.com/manikantasaiteja/tracker-website)

---

## What's inside

```
tracker-website/
├── app/                        # Next.js 15 App Router
│   ├── page.tsx                # Landing page
│   ├── login/                  # Login page
│   ├── register/               # Register page
│   ├── reset-password/         # Password reset
│   ├── dashboard/              # Main dashboard
│   ├── tools/
│   │   ├── ats-checker/        # ATS score checker
│   │   ├── resume-builder/     # Resume optimizer
│   │   └── cover-letter/       # Cover letter generator
│   ├── settings/gmail-sync/    # Gmail sync settings
│   ├── profile/                # User profile
│   └── api/
│       ├── ai/generate/        # Groq AI endpoint (all tools)
│       ├── auth/callback/      # Google OAuth callback
│       ├── gmail/              # Gmail OAuth + sync
│       └── debug/              # Env var debug endpoint
├── components/                 # Shared React components
├── lib/                        # Supabase client, types, Gmail parser
├── supabase/                   # SQL migrations
└── mobile/                     # React Native (Expo) app → see mobile/README.md
```

---

## Stack

| Layer | Tech |
|---|---|
| Web framework | Next.js 15 (App Router, Turbopack) |
| Mobile | React Native — Expo SDK 54 |
| Auth + Database | Supabase (PostgreSQL + Auth) |
| AI | Groq API — `openai/gpt-oss-120b` with model fallback |
| Gmail sync | Google OAuth 2.0 + Gmail API |
| Deployment | Vercel |
| UI | Ant Design, custom CSS (dark + light mode) |

---

## Features

### Web
- **Landing page** — hero, features grid, stats, CTA, fully responsive
- **Auth** — email/password + Google OAuth sign-in
- **Dashboard** — add, edit, delete, filter applications by status; card view on mobile, table on desktop/tablet
- **ATS Checker** — upload PDF or paste CV, score against a job description, matched/missing keywords, AI suggestions
- **Resume Optimizer** — match score, missing keywords, priority-coloured suggestion cards per CV section
- **Cover Letter** — generate a tailored letter, preview in-page, copy/download as TXT or formatted PDF
- **Gmail Sync** — Google OAuth connect, auto-detect job application emails
- **Dark/light mode** — full theme support
- **Responsive** — phone, tablet portrait/landscape, desktop

### Mobile (Expo Go / App Store / Play Store)
- Landing screen with sign in / create account
- Dashboard with full CRUD, status filter chips, pull-to-refresh
- All 3 AI tools (call the web API — no duplicate logic)
- Gmail sync screen
- Profile screen with name edit and sign out

---

## Running locally

```bash
npm install
cp .env.example .env.local   # fill in your keys (see table below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only) |
| `GROQ_API_KEY` | Groq API key — get free at [console.groq.com](https://console.groq.com/keys) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | `https://trackr.saiteja.cloud/api/gmail/callback` |
| `NEXT_PUBLIC_APP_URL` | Public app URL e.g. `https://trackr.saiteja.cloud` |

---

## Supabase setup

Run this in your Supabase SQL editor before using Gmail sync:

```
supabase/gmail-sync-tables.sql
```

Also enable the **Google** provider in Supabase → Authentication → Providers and add your redirect URL:

```
https://trackr.saiteja.cloud/api/auth/callback
```

---

## AI tools

All three tools call `POST /api/ai/generate` with a `tool` field (`ats`, `resume`, `cover-letter`).

The route tries models in order until one succeeds:
1. `openai/gpt-oss-120b`
2. `openai/gpt-oss-20b`
3. `qwen/qwen3.8-27b`

---

## Mobile app

See [`mobile/README.md`](./mobile/README.md) for full setup and build instructions.

```bash
cd mobile
npm install
npx expo start --clear    # scan QR with Expo Go (SDK 54)
```

---

## Deployment

The web app deploys automatically to Vercel on every push to `main`. The `vercel.json` pins the build to Next.js and excludes the `mobile/` folder from the build process.

```json
{
  "buildCommand": "next build",
  "installCommand": "npm install",
  "framework": "nextjs"
}
```
