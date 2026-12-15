# Trackr

A full-stack job application tracker with AI-powered tools, Gmail sync, Google OAuth, and a React Native mobile app.

**Live:** [trackr.saiteja.cloud](https://trackr.saiteja.cloud) · **Repo:** [github.com/manikantasaiteja/tracker-website](https://github.com/manikantasaiteja/tracker-website)

---

## Stack

| Layer | Tech |
|---|---|
| Web | Next.js 15 (App Router, Turbopack) |
| Mobile | React Native — Expo SDK 54 |
| Database + Auth | Supabase (PostgreSQL) |
| AI | Groq API (model fallback chain) |
| Gmail | Google OAuth 2.0 + Gmail API |
| Deployment | Vercel |
| UI | Ant Design + custom CSS |

---

## Features

- **Landing page** — hero, feature grid, stats, responsive
- **Auth** — email/password + Google OAuth, no approval gate
- **Dashboard** — add, edit, delete, filter applications; card view on mobile, table on desktop
- **ATS Checker** — upload PDF or paste CV, score against job description
- **Resume Optimizer** — match score, missing keywords, priority suggestions per CV section
- **Cover Letter** — AI-generated letter, preview, copy, download as PDF
- **Gmail Sync** — connect Gmail, auto-detect job emails, manual + auto sync every 10 min
- **Dark / light mode**
- **Fully responsive** — phone, tablet portrait/landscape, desktop

---

## Quick start

```bash
git clone https://github.com/manikantasaiteja/tracker-website.git
cd tracker-website
npm install
cp .env.example .env.local   # fill in keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service role key (server only) |
| `GROQ_API_KEY` | ✅ | Groq API key — [console.groq.com](https://console.groq.com/keys) |
| `GOOGLE_CLIENT_ID` | ✅ | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | ✅ | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | ✅ | `https://your-domain.com/api/gmail/callback` |
| `NEXT_PUBLIC_APP_URL` | ✅ | Your public URL e.g. `https://trackr.saiteja.cloud` |

---

## Supabase setup

Run these in your Supabase SQL Editor:

```
supabase/gmail-sync-tables.sql   -- gmail_tokens and gmail_sync_log tables
supabase/approve-all-users.sql   -- approve existing users (run once)
```

Enable Google provider: Supabase Dashboard → Authentication → Providers → Google.

Add redirect URL: `https://your-domain.com/api/auth/callback`

---

## Docs

| File | Contents |
|---|---|
| `DEVELOPMENT.md` | Architecture, API reference, data models, local dev guide |
| `DESIGN_SYSTEM.md` | Colours, typography, components, breakpoints |
| `mobile/README.md` | Mobile app setup, screens, build for stores |

---

## Mobile app

```bash
cd mobile
npm install
npx expo start --clear   # scan QR with Expo Go (SDK 54)
```

See [`mobile/README.md`](./mobile/README.md) for full instructions.

---

## Deployment

Vercel auto-deploys on every push to `main`. The `vercel.json` pins the build to Next.js and excludes the `mobile/` folder.
