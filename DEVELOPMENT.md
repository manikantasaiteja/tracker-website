# Trackr — Development Guide

Everything a developer needs to understand, run, and extend the codebase.

---

## Table of contents

1. [Architecture overview](#architecture-overview)
2. [Project structure](#project-structure)
3. [Local development](#local-development)
4. [Environment variables](#environment-variables)
5. [Database schema](#database-schema)
6. [API reference](#api-reference)
7. [Auth flow](#auth-flow)
8. [Gmail sync flow](#gmail-sync-flow)
9. [AI tools](#ai-tools)
10. [Deployment](#deployment)
11. [Known issues and decisions](#known-issues-and-decisions)

---

## Architecture overview

```
Browser / Mobile
      │
      ▼
  Next.js 15 (Vercel)
  ├── App Router pages (SSG + client components)
  ├── API routes (serverless functions)
  │     ├── /api/ai/generate      ← Groq AI
  │     ├── /api/auth/callback    ← Google OAuth (Supabase)
  │     ├── /api/gmail/*          ← Gmail OAuth + sync
  │     └── /api/resume/*         ← File upload/download
  │
  ├── Supabase
  │     ├── PostgreSQL database
  │     ├── Auth (email + Google OAuth)
  │     └── Storage (CV/cover letter files)
  │
  └── Groq API (AI generation)
```

The mobile app (Expo) talks directly to Supabase for auth and data, and calls the deployed Next.js API for AI features.

---

## Project structure

```
tracker-website/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page
│   ├── layout.tsx                # Root layout (metadata, viewport)
│   ├── globals.css               # All styles (~10,000 lines)
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── reset-password/page.tsx
│   ├── pending-approval/page.tsx # Legacy — not used (approval removed)
│   ├── dashboard/page.tsx
│   ├── profile/page.tsx
│   ├── about/page.tsx
│   ├── help/page.tsx
│   ├── tools/
│   │   ├── page.tsx              # Tools menu
│   │   ├── ats-checker/page.tsx
│   │   ├── resume-builder/page.tsx
│   │   └── cover-letter/page.tsx
│   ├── settings/
│   │   └── gmail-sync/page.tsx
│   ├── admin/
│   │   ├── login/page.tsx
│   │   └── dashboard/page.tsx
│   └── api/
│       ├── ai/generate/route.ts
│       ├── auth/callback/route.ts
│       ├── debug/route.ts        # Disabled in production
│       ├── gmail/
│       │   ├── auth/route.ts
│       │   ├── callback/route.ts
│       │   ├── sync/route.ts
│       │   ├── status/route.ts
│       │   └── disconnect/route.ts
│       └── resume/
│           ├── upload/route.ts
│           ├── download/route.ts
│           └── delete/route.ts
│
├── components/
│   ├── auth-form.tsx             # Login + register + Google OAuth
│   ├── dashboard-app.tsx         # Main dashboard (table + mobile cards)
│   └── dashboard-header.tsx      # Sticky nav header
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser Supabase client (singleton)
│   │   └── env.ts                # Env var validation
│   ├── gmail/
│   │   ├── oauth.ts              # Google OAuth2 client factory
│   │   ├── parser.ts             # Email → ParsedEmail
│   │   └── supabase-admin.ts     # Service role client (server only)
│   └── types.ts                  # ApplicationStatus, ApplicationRecord, etc.
│
├── supabase/
│   ├── gmail-sync-tables.sql     # Create gmail_tokens + gmail_sync_log
│   └── approve-all-users.sql     # One-time: approve all existing users
│
├── mobile/                       # React Native (Expo SDK 54)
│
├── vercel.json                   # Vercel build config
├── next.config.ts
├── tsconfig.json                 # Excludes mobile/ from web TS check
├── DESIGN_SYSTEM.md
└── DEVELOPMENT.md                # This file
```

---

## Local development

### Prerequisites

- Node.js 18+
- A Supabase project
- A Groq API key (free at [console.groq.com](https://console.groq.com/keys))
- Google Cloud project with OAuth credentials (optional — only needed for Gmail sync)

### Steps

```bash
# 1. Clone
git clone https://github.com/manikantasaiteja/tracker-website.git
cd tracker-website

# 2. Install
npm install

# 3. Environment
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
# SUPABASE_SERVICE_ROLE_KEY, GROQ_API_KEY

# 4. Database
# In Supabase SQL Editor, run:
#   supabase/gmail-sync-tables.sql

# 5. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful scripts

```bash
npm run dev          # Start dev server (Turbopack)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
```

---

## Environment variables

| Variable | Where used | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + server | Public — safe in browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Never expose to client |
| `GROQ_API_KEY` | Server only (`/api/ai/generate`) | Never expose to client |
| `GOOGLE_CLIENT_ID` | Server only | Gmail OAuth |
| `GOOGLE_CLIENT_SECRET` | Server only | Gmail OAuth |
| `GOOGLE_REDIRECT_URI` | Server only | Must match Google Cloud Console |
| `NEXT_PUBLIC_APP_URL` | Client + server | Used in OAuth redirects |

---

## Database schema

### `applications` table

| Column | Type | Description |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | References `auth.users` |
| `company` | TEXT | Company name |
| `role` | TEXT | Job title |
| `status` | TEXT | One of the ApplicationStatus values |
| `date_applied` | DATE | Application date |
| `location` | TEXT | Optional |
| `job_url` | TEXT | Optional |
| `cv_file_url` | TEXT | Supabase Storage URL |
| `cv_file_name` | TEXT | Original filename |
| `cover_letter_file_url` | TEXT | Supabase Storage URL |
| `cover_letter_file_name` | TEXT | Original filename |
| `created_at` | TIMESTAMPTZ | Auto |
| `updated_at` | TIMESTAMPTZ | Auto |

### `user_profiles` table

| Column | Type | Description |
|---|---|---|
| `id` | UUID | References `auth.users` |
| `full_name` | TEXT | |
| `email` | TEXT | |
| `phone_number` | TEXT | |
| `is_approved` | BOOLEAN | Always `true` — approval system removed |
| `created_at` | TIMESTAMPTZ | |
| `updated_at` | TIMESTAMPTZ | |

### `gmail_tokens` table

| Column | Type | Description |
|---|---|---|
| `user_id` | UUID | Primary key, references `auth.users` |
| `gmail_email` | TEXT | Connected Gmail address |
| `access_token` | TEXT | Google access token |
| `refresh_token` | TEXT | Google refresh token |
| `token_expiry` | TIMESTAMPTZ | Access token expiry |
| `scope` | TEXT | Granted OAuth scopes |
| `last_sync_at` | TIMESTAMPTZ | Last successful sync |
| `emails_imported` | INTEGER | Running total |
| `created_at` | TIMESTAMPTZ | |
| `updated_at` | TIMESTAMPTZ | |

### `gmail_sync_log` table

| Column | Type | Description |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | References `auth.users` |
| `gmail_message_id` | TEXT | Unique Gmail message ID |
| `subject` | TEXT | Email subject |
| `sender` | TEXT | From address |
| `company` | TEXT | Extracted company name |
| `role` | TEXT | Extracted job title |
| `status_detected` | TEXT | Detected application status |
| `synced_at` | TIMESTAMPTZ | When this message was processed |

---

## API reference

### `POST /api/ai/generate`

Runs all three AI tools. Requires `Authorization: Bearer <supabase_token>`.

**Request body:**

```ts
{
  tool: "ats" | "resume" | "cover-letter",
  cvText: string,
  jobDescription: string,
  userInfo?: { fullName: string, email: string, phone: string }  // cover-letter only
}
```

**Response:**

- `ats` → `{ score, matchedKeywords, missingKeywords, suggestions, summary }`
- `resume` → `{ matchScore, missingKeywords, suggestions: Suggestion[], summary }`
- `cover-letter` → `{ coverLetter: string }`

**Model fallback chain:** `openai/gpt-oss-120b` → `openai/gpt-oss-20b` → `qwen/qwen3.8-27b`

---

### `GET /api/auth/callback`

Google OAuth callback for Supabase sign-in. Exchanges code, creates user profile, redirects to `/dashboard`.

---

### `GET /api/gmail/auth`

Initiates Gmail OAuth flow. Returns `{ url }` — redirect user to this URL.

Requires `Authorization: Bearer <supabase_token>`.

---

### `GET /api/gmail/callback`

Handles Google OAuth callback for Gmail. Exchanges code, stores tokens in `gmail_tokens`, redirects to `/settings/gmail-sync?gmail_connected=true`.

Error redirects use `?gmail_error=<reason>` with these values:
- `access_denied` — user denied consent
- `missing_params` — code or state missing
- `invalid_state` — state decode failed
- `token_exchange_failed` — Google rejected the code
- `no_access_token` — Google returned no token
- `db_error` — Supabase upsert failed
- `server_error` — unexpected crash
- `config_error` — Google OAuth env vars missing

---

### `POST /api/gmail/sync`

Syncs Gmail inbox for job-related emails. Requires `Authorization: Bearer <supabase_token>`.

**Logic:**
1. Load OAuth tokens for user from `gmail_tokens`
2. Check for a Gmail label named `Jobs` — use it if found
3. If no label, search inbox with job keyword query
4. Fetch up to 50 messages, skip already-synced IDs
5. Parse each email → detect status → upsert into `applications`
6. Log each message ID in `gmail_sync_log` to prevent duplicates

**Response:** `{ imported, updated, skipped, total, message }`

---

### `GET /api/gmail/status`

Returns connection status for the authenticated user.

**Response (connected):**
```json
{
  "connected": true,
  "gmailEmail": "user@gmail.com",
  "lastSyncAt": "2026-12-01T10:00:00Z",
  "emailsImported": 42,
  "connectedAt": "2026-11-01T08:00:00Z"
}
```

**Response (not connected):** `{ "connected": false }`

---

### `POST /api/gmail/disconnect`

Revokes Google token and deletes the row from `gmail_tokens`.

---

### `POST /api/resume/upload`

Uploads a CV or cover letter file to Supabase Storage and updates the application record.

---

### `GET /api/resume/download`

Returns a signed download URL for a stored file.

---

### `POST /api/resume/delete`

Deletes a file from Supabase Storage and clears the URL from the application record.

---

## Auth flow

### Email / password

```
User fills form → supabase.auth.signInWithPassword()
  ↓ success
Ensure user_profiles row exists (create with is_approved: true if missing)
  ↓
router.replace("/dashboard")
```

### Google OAuth (sign in)

```
User clicks "Continue with Google"
  ↓
supabase.auth.signInWithOAuth({ provider: "google" })
  ↓ Google consent
/api/auth/callback?code=...
  ↓
supabase.auth.exchangeCodeForSession(code)
  ↓
Ensure user_profiles row exists
  ↓
router.replace("/dashboard")
```

### Password reset

```
User enters email → supabase.auth.resetPasswordForEmail()
  ↓ email sent
User clicks link → /reset-password#access_token=...
  ↓
onAuthStateChange("PASSWORD_RECOVERY") fires
  ↓
User enters new password → supabase.auth.updateUser()
```

---

## Gmail sync flow

```
1. User clicks "Connect Gmail" on /settings/gmail-sync
2. GET /api/gmail/auth → returns Google OAuth URL
3. Browser redirects to Google consent screen
4. User approves → Google redirects to /api/gmail/callback?code=...&state=...
5. Callback exchanges code for tokens, stores in gmail_tokens
6. Redirects to /settings/gmail-sync?gmail_connected=true
7. User clicks "Sync Now" → POST /api/gmail/sync
8. Sync fetches emails, parses them, upserts into applications
9. Auto-sync runs every 10 minutes while page is open
```

**Email parsing** (`lib/gmail/parser.ts`):
- Company extracted from sender domain (`recruiting@google.com` → `Google`)
- Role extracted from subject using regex patterns
- Status detected by keyword matching (Interview, Offer, Rejected, Assessment, Applied)

---

## AI tools

All three tools use `POST /api/ai/generate`. Prompts are built server-side.

### ATS Checker
- Input: CV text + job description
- Output: score (0–100), matched keywords, missing keywords, suggestions, summary
- Response format: JSON

### Resume Optimizer
- Input: CV text + job description
- Output: matchScore, missingKeywords, suggestions (with section, type, priority, suggested, reason), summary
- Response format: JSON

### Cover Letter
- Input: CV text + job description + user info (name, email, phone)
- Output: plain text cover letter (~300–380 words)
- Response format: `{ coverLetter: string }`
- PDF download: generated client-side using jsPDF with helvetica font

---

## Deployment

### Vercel (web)

Auto-deploys on push to `main`. Config in `vercel.json`:

```json
{
  "buildCommand": "next build",
  "installCommand": "npm install",
  "framework": "nextjs"
}
```

**Required env vars in Vercel:** all variables listed in the Environment variables section above.

### Mobile (Expo)

```bash
cd mobile
npm install -g eas-cli
eas login
eas build --platform android   # Play Store
eas build --platform ios       # App Store
```

---

## Known issues and decisions

| Issue | Decision |
|---|---|
| `googleapis` type conflict with `google-auth-library` | Used `as any` cast on `google.oauth2()` and `google.gmail()` — two copies of `google-auth-library` in nested node_modules cause incompatible private declarations |
| Admin approval system | Removed — `is_approved` column kept in DB but always set to `true`. Run `supabase/approve-all-users.sql` to unblock existing users |
| Groq model deprecation | Model waterfall: `openai/gpt-oss-120b` → `openai/gpt-oss-20b` → `qwen/qwen3.8-27b`. Check available models at `GET https://api.groq.com/openai/v1/models` |
| jsPDF `justify` alignment | Disabled — jsPDF stretches short lines causing spaced-out text. All body text is left-aligned |
| `mobile/` in root tsconfig | Excluded — Vercel doesn't install mobile deps so Expo/RN types are missing at build time |
| Expo SDK version | SDK 54 required — Expo Go app must be SDK 54. `newArchEnabled: false` for Expo Go compatibility |
| Gmail label requirement | Removed — sync now falls back to keyword search in inbox if no `Jobs` label exists |
