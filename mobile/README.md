# Trackr Mobile

React Native (Expo) app for [Trackr](https://trackr.saiteja.cloud) — iOS and Android.

Shares the same Supabase backend and AI API as the web app. No duplicate logic.

---

## Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK 51 |
| Navigation | Expo Router (file-based) |
| Auth + Database | Supabase |
| Token storage | `expo-secure-store` |
| Language | TypeScript |

## Screens

| Screen | Description |
|---|---|
| Login / Register | Email + password auth via Supabase |
| Forgot Password | Sends reset link to email |
| **Dashboard** | View, add, edit, delete applications — filter by status, stats bar, pull-to-refresh |
| **Tools** | Launches ATS Checker, Resume Optimizer, Cover Letter |
| ATS Checker | Paste resume + job description → AI score and feedback |
| Resume Optimizer | Paste resume + target role → AI improvement suggestions |
| Cover Letter | Fill in details → AI generates a tailored letter |
| **Gmail** | Connect Gmail account + sync inbox for job emails |
| **Profile** | Edit name, view account info, sign out |

All AI tools call `https://trackr.saiteja.cloud/api/ai/generate` — no separate AI setup needed.

## Project structure

```
mobile/
├── app/
│   ├── _layout.tsx          # Root layout — handles auth redirect
│   ├── (auth)/              # Login, Register, Forgot password
│   ├── (tabs)/              # Bottom tab screens: Dashboard, Tools, Gmail, Profile
│   └── tools/               # ATS Checker, Resume Optimizer, Cover Letter
├── components/
│   └── ToolScreen.tsx       # Shared layout for all AI tool screens
├── lib/
│   ├── supabase.ts          # Supabase client (SecureStore adapter)
│   ├── api.ts               # Application CRUD + AI fetch helpers
│   └── types.ts             # Shared types and status colors
├── constants/
│   └── theme.ts             # Colors, spacing, font sizes, border radii
├── hooks/
│   └── useAuth.ts           # Session state hook
├── app.json                 # Expo config (bundle IDs, scheme, plugins)
├── eas.json                 # EAS Build config for App Store / Play Store
└── .env                     # Local env (not committed)
```

## Getting started

**Prerequisites:** Node.js 18+, and [Expo Go](https://expo.dev/go) on your phone.

```bash
cd mobile
npm install
npm start
```

- Press `a` — Android emulator
- Press `i` — iOS simulator
- Scan QR — Expo Go on your phone

## Environment

The `.env` file needs one variable:

```
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

This is the same value as `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the web app's `.env.local`.

## Building for stores

Install EAS CLI and log in first:

```bash
npm install -g eas-cli
eas login
```

Then build:

```bash
eas build --platform android   # produces APK / AAB
eas build --platform ios       # produces IPA (requires Apple Developer account)
```

Builds are configured in `eas.json`. The `production` profile submits to the stores; `preview` distributes internally for testing.

## Notes

- Gmail OAuth opens in a browser via `expo-web-browser` and redirects back to the app using the `trackr://` deep link scheme.
- Auth tokens are stored securely using `expo-secure-store` on device (not AsyncStorage).
- The app uses a dark theme throughout, matching the web app's color palette.
