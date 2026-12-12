# Trackr Mobile

React Native (Expo SDK 54) app for [Trackr](https://trackr.saiteja.cloud) — iOS and Android.

Shares the same Supabase backend and calls the deployed Next.js API for all AI features. No duplicate logic.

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
| **Landing** | Hero, feature list, Sign in / Create account buttons |
| **Login** | Email + password via Supabase |
| **Register** | Full name, email, password |
| **Forgot Password** | Sends reset link to email |
| **Dashboard** | View, add, edit, delete applications — status filter chips, stats bar, pull-to-refresh |
| **Tools** | Menu linking to all 3 AI tools |
| **ATS Checker** | Paste CV + job description → AI score, keywords, suggestions |
| **Resume Optimizer** | Paste CV + target role → AI improvement suggestions |
| **Cover Letter** | Fill details → AI generates a tailored letter |
| **Gmail** | Connect Gmail account + sync inbox |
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
│   │   ├── dashboard.tsx     # Full CRUD application list
│   │   ├── tools.tsx         # Tool menu
│   │   ├── gmail.tsx         # Gmail sync
│   │   └── profile.tsx
│   └── tools/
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
│   └── theme.ts              # Colours, spacing, font sizes
├── hooks/
│   └── useAuth.ts            # Session state hook
├── app.json                  # Expo config (SDK 54, bundle IDs, scheme)
├── eas.json                  # EAS Build config
└── .env                      # Local env (not committed)
```

---

## Getting started

**Prerequisites:** Node.js 18+, [Expo Go](https://expo.dev/go) (SDK 54) on your phone.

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

---

## Environment

Create a `.env` file in the `mobile/` folder:

```
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

This is the same value as `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the web app's `.env.local`.

---

## Building for stores

Install EAS CLI:

```bash
npm install -g eas-cli
eas login
```

Build:

```bash
eas build --platform android   # APK / AAB for Play Store
eas build --platform ios       # IPA for App Store (requires Apple Developer account)
```

Profiles are defined in `eas.json`:
- `development` — dev client, internal distribution
- `preview` — internal testing APK/IPA
- `production` — store submission

---

## Notes

- The app uses a **dark theme** throughout, matching the web app colours.
- Auth tokens are stored via `AsyncStorage` (compatible with Expo Go SDK 54).
- Gmail OAuth opens in a browser via `expo-web-browser` using the `trackr://` deep link scheme.
- `newArchEnabled` is set to `false` for Expo Go compatibility.
- The `mobile/` folder is excluded from the root `tsconfig.json` so Vercel doesn't try to type-check it.
