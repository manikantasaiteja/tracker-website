# Trackr Mobile

React Native (Expo) mobile app for [Trackr](https://trackr.saiteja.cloud).

## Stack

- **Expo** (SDK 51) with Expo Router for navigation
- **Supabase** — same backend as the web app
- **TypeScript** throughout

## Getting started

```bash
cd mobile
npm install
npm start
```

Then press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with Expo Go.

## Project structure

```
mobile/
├── app/
│   ├── (auth)/          # Login, Register, Forgot password
│   ├── (tabs)/          # Main tabs: Dashboard, Tools, Gmail, Profile
│   └── tools/           # ATS Checker, Resume Optimizer, Cover Letter
├── components/
│   └── ToolScreen.tsx   # Reusable AI tool layout
├── lib/
│   ├── supabase.ts      # Supabase client (SecureStore for tokens)
│   ├── api.ts           # Data fetching helpers
│   └── types.ts         # Shared types
├── constants/
│   └── theme.ts         # Colors, spacing, font sizes
└── hooks/
    └── useAuth.ts       # Auth state hook
```

## Environment

Copy `.env.example` to `.env` and fill in:

```
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-key
```

The Supabase anon key is the same as `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the web app.

## AI Tools

The mobile app calls the existing Next.js API at `https://trackr.saiteja.cloud/api/ai/generate` — no duplicate AI logic.

## Building for stores (later)

```bash
npm install -g eas-cli
eas login
eas build --platform android   # APK / AAB
eas build --platform ios       # IPA
```
