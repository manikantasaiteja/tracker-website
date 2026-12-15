# Trackr Mobile

React Native (Expo SDK 54) app for [Trackr](https://trackr.saiteja.cloud).

Shares the same Supabase backend and calls the deployed Next.js API for AI features. No duplicate logic.

---

## Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 54 |
| Navigation | Expo Router 4 (file-based) |
| Auth + Database | Supabase |
| Token storage | AsyncStorage |
| Language | TypeScript |

---

## Screens

| Screen | Description |
|---|---|
| **Landing** | Hero, feature list, Sign in / Create account |
| **Login** | Email + password via Supabase |
| **Register** | Full name, email, password — instant access, no approval wait |
| **Forgot Password** | Sends reset link to email |
| **Dashboard** | View, add, edit, delete applications — status filter chips, stats bar, pull-to-refresh |
| **Tools** | Menu linking to all 3 AI tools |
| **ATS Checker** | Paste CV + job description → AI score, keywords, suggestions |
| **Resume Optimizer** | Paste CV + target role → AI improvement suggestions |
| **Cover Letter** | Fill details → AI generates a tailored letter |
| **Gmail** | Connect Gmail + sync inbox for job emails |
| **Profile** | Edit name, view account info, sign out |

All AI tools call `https://trackr.saiteja.cloud/api/ai/generate`.

---

## Project structure

```
mobile/
├── app/
│   ├── _layout.tsx           # Root layout — auth redirect logic
│   ├── (auth)/
│   │   ├── index.tsx         # Landing screen
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Bottom tab bar
│   │   ├── dashboard.tsx     # Full CRUD application list
│   │   ├── tools.tsx         # Tool menu
│   │   ├── gmail.tsx         # Gmail sync
│   │   └── profile.tsx
│   └── tools/
│       ├── _layout.tsx
│       ├── ats-checker.tsx
│       ├── resume-optimizer.tsx
│       └── cover-letter.tsx
├── components/
│   └── ToolScreen.tsx        # Shared AI tool layout
├── lib/
│   ├── supabase.ts           # Supabase client (AsyncStorage)
│   ├── api.ts                # Application CRUD + AI helpers
│   └── types.ts              # Shared types and status colours
├── constants/
│   └── theme.ts              # Colours, spacing, font sizes, radii
├── hooks/
│   └── useAuth.ts            # Session state hook
├── app.json                  # Expo config (SDK 54, scheme, bundle IDs)
├── babel.config.js
├── eas.json                  # EAS Build profiles
├── tsconfig.json
└── .env                      # Local env (not committed)
```

---

## Getting started

**Prerequisites:** Node.js 18+, [Expo Go](https://expo.dev/go) (SDK 54) installed on your phone.

```bash
cd mobile
npm install
npx expo start --clear
```

- **Android** — open Expo Go → Scan QR code
- **iPhone** — open Camera app → scan QR → tap banner

If your phone and PC are on different networks:

```bash
npx expo start --clear --tunnel
```

Install `@expo/ngrok` when prompted (say yes).

---

## Environment

Create a `.env` file in the `mobile/` folder:

```
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

This is the same value as `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the web `.env.local`.

---

## Building for stores

```bash
npm install -g eas-cli
eas login
eas build --platform android   # APK / AAB for Play Store
eas build --platform ios       # IPA for App Store (requires Apple Developer account)
```

Profiles in `eas.json`:
- `development` — dev client, internal distribution
- `preview` — internal testing
- `production` — store submission

---

## Notes

- **Dark theme only** — matches the web app colour palette
- **AsyncStorage** for auth tokens — compatible with Expo Go SDK 54
- **`newArchEnabled: false`** — required for Expo Go compatibility
- **Gmail OAuth** opens in browser via `expo-web-browser`, returns via `trackr://` deep link
- **`mobile/` excluded from root tsconfig** — Vercel doesn't install mobile deps so Expo types would cause build failures
- **No approval gate** — users can sign in immediately after registering
