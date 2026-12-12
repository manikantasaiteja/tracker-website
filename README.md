# Trackr

A job application tracker with AI-powered tools, Gmail sync, and a React Native mobile app.

**Live site:** [trackr.saiteja.cloud](https://trackr.saiteja.cloud)

---

## What's inside

```
tracker-website/
├── app/                  # Next.js 14 App Router (web)
│   ├── (auth)/           # Login, register, reset password
│   ├── api/              # API routes (AI, Gmail OAuth, debug)
│   └── tools/            # ATS checker, resume optimizer, cover letter
├── components/           # React components
├── lib/                  # Supabase client, types, Gmail parser
├── supabase/             # SQL migrations
└── mobile/               # React Native (Expo) mobile app ← see mobile/README.md
```

## Stack

| Layer | Tech |
|---|---|
| Web framework | Next.js 14 (App Router) |
| Mobile | React Native via Expo SDK 51 |
| Auth + Database | Supabase (PostgreSQL + Auth) |
| AI | Groq API (`openai/gpt-oss-120b`) |
| Gmail sync | Google OAuth 2.0 + Gmail API |
| Deployment | Vercel |

## Features

- **Dashboard** — add, edit, delete, and filter job applications by status
- **ATS Checker** — score your resume against a job description
- **Resume Optimizer** — get targeted improvement suggestions
- **Cover Letter** — generate a tailored letter, copy or download as PDF
- **Gmail Sync** — auto-detect application emails from your inbox
- **Dark mode** — full dark theme throughout

## Running locally

```bash
npm install
cp .env.example .env.local   # fill in your keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `GROQ_API_KEY` | Groq API key |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | OAuth callback URL (e.g. `https://trackr.saiteja.cloud/api/gmail/callback`) |
| `NEXT_PUBLIC_APP_URL` | Public app URL |

## Supabase setup

Run the following in your Supabase SQL editor before using Gmail sync:

```
supabase/gmail-sync-tables.sql
```

## Mobile app

The React Native app lives in [`mobile/`](./mobile/README.md). It shares the same Supabase backend and calls the deployed Next.js API for AI features.

```bash
cd mobile
npm install
npm start       # scan QR with Expo Go
```
