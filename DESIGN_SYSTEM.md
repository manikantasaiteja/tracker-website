# Trackr Design System

This document covers the visual language, tokens, components, and patterns used across the Trackr web app and mobile app.

---

## Principles

- **Dark-first** — the default theme is dark. Light mode is a toggle.
- **Consistent tokens** — all colours, spacing, and radii come from CSS variables (web) or the `constants/theme.ts` file (mobile). No hardcoded magic values.
- **Responsive by default** — every component handles phone, tablet portrait, tablet landscape, and desktop.
- **Accessible** — sufficient contrast ratios, focus rings on interactive elements, semantic HTML.

---

## Themes

The web app supports dark and light mode via a `data-theme` attribute on `<html>`. The mobile app is dark-only.

Theme is persisted in `localStorage` under the key `trackr-theme` and applied on mount in every page:

```ts
const saved = window.localStorage.getItem("trackr-theme");
document.documentElement.dataset.theme = saved === "light" ? "light" : "dark";
```

---

## Colour Tokens — Web (`globals.css`)

### Dark mode (default)

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0a0e1a` | Page background |
| `--bg-accent` | `#141b2e` | Slightly lighter background areas |
| `--surface` | `rgba(20,27,46,0.85)` | Card / panel backgrounds |
| `--surface-strong` | `#1a2332` | Elevated surfaces |
| `--surface-soft` | `rgba(30,39,60,0.88)` | Input backgrounds, subtle fills |
| `--border` | `rgba(139,157,255,0.12)` | Subtle borders |
| `--border-strong` | `rgba(139,157,255,0.22)` | Visible borders, dividers |
| `--text` | `#f0f4ff` | Primary text |
| `--text-muted` | `#a8b5d8` | Secondary text, labels |
| `--text-soft` | `#7a8ab8` | Tertiary text, hints, placeholders |
| `--accent` | `#6b7fff` | Primary brand colour, buttons, links |
| `--accent-strong` | `#5568ff` | Hover/active accent |
| `--accent-glow` | `rgba(107,127,255,0.25)` | Focus rings, button shadows |
| `--success` | `#4ade80` | Success states, offers, matched keywords |
| `--danger` | `#f87171` | Errors, destructive actions, missing keywords |
| `--warning` | `#fbbf24` | Warnings, medium priority |
| `--info` | `#60a5fa` | Informational states |
| `--shadow` | `0 30px 80px rgba(0,5,20,0.5)` | Card shadows |

### Light mode (`:root[data-theme="light"]`)

| Token | Value |
|---|---|
| `--bg` | `#f8faff` |
| `--bg-accent` | `#eef4ff` |
| `--surface` | `rgba(255,255,255,0.95)` |
| `--accent` | `#4f5fff` |
| `--accent-strong` | `#3b4de8` |
| `--text` | `#1a2332` |
| `--text-muted` | `#5a6b8a` |
| `--success` | `#10b981` |
| `--danger` | `#ef4444` |
| `--warning` | `#f59e0b` |
| `--info` | `#3b82f6` |

---

## Colour Tokens — Mobile (`constants/theme.ts`)

```ts
Colors.primary        // #6366f1 — primary brand, buttons, tabs
Colors.primaryDark    // #4f46e5 — hover/active
Colors.primaryLight   // #a5b4fc — tints
Colors.background     // #0f0f1a — screen background
Colors.surface        // #1a1a2e — card/panel background
Colors.surfaceAlt     // #16213e — alternate surface
Colors.border         // #2a2a4a — borders, dividers
Colors.text           // #e2e8f0 — primary text
Colors.textMuted      // #94a3b8 — secondary text
Colors.textDim        // #64748b — hints, placeholders
Colors.success        // #10b981
Colors.warning        // #f59e0b
Colors.error          // #ef4444
Colors.white          // #ffffff
```

---

## Border Radius — Web

| Token | Value | Usage |
|---|---|---|
| `--radius-lg` | `28px` | Modal cards, auth cards |
| `--radius-md` | `18px` | Panels, stat cards, feature cards |
| `--radius-sm` | `12px` | Inputs, buttons, tags, badges |

## Border Radius — Mobile (`constants/theme.ts`)

| Token | Value |
|---|---|
| `Radius.sm` | `6px` |
| `Radius.md` | `10px` |
| `Radius.lg` | `16px` |
| `Radius.xl` | `24px` |
| `Radius.full` | `9999px` |

---

## Spacing — Mobile (`constants/theme.ts`)

| Token | Value |
|---|---|
| `Spacing.xs` | `4px` |
| `Spacing.sm` | `8px` |
| `Spacing.md` | `16px` |
| `Spacing.lg` | `24px` |
| `Spacing.xl` | `32px` |
| `Spacing.xxl` | `48px` |

Web spacing uses `rem` units directly (no token system). Common values: `0.5rem`, `1rem`, `1.5rem`, `2rem`, `4rem`.

---

## Typography

### Web

Font stack: `"Avenir Next", "Segoe UI", "Helvetica Neue", sans-serif`

| Use | Size | Weight |
|---|---|---|
| Page heading (h1) | `clamp(2rem, 3vw, 3.4rem)` | 800 |
| Section heading (h2) | `clamp(1.8rem, 4vw, 2.8rem)` | 800 |
| Card heading | `1.1–1.6rem` | 700 |
| Body | `0.95rem` | 400 |
| Label / hint | `0.82–0.86rem` | 500–600 |
| Badge / tag | `0.72–0.76rem` | 700 |
| Eyebrow | `0.76rem` | 700, uppercase, 0.2em letter-spacing |

### Mobile (`constants/theme.ts`)

| Token | Value |
|---|---|
| `FontSize.xs` | `11px` |
| `FontSize.sm` | `13px` |
| `FontSize.md` | `15px` |
| `FontSize.lg` | `17px` |
| `FontSize.xl` | `20px` |
| `FontSize.xxl` | `24px` |
| `FontSize.xxxl` | `30px` |

---

## Background

The page background is a layered radial gradient on a dark base:

```css
/* Dark */
background:
  radial-gradient(circle at top left, rgba(107,127,255,0.15), transparent 35%),
  radial-gradient(circle at bottom right, rgba(74,222,128,0.1), transparent 30%),
  radial-gradient(circle at center, rgba(96,165,250,0.08), transparent 50%),
  linear-gradient(160deg, var(--bg) 0%, #050810 100%);

/* Light */
background:
  radial-gradient(circle at top left, rgba(79,95,255,0.06), transparent 45%),
  radial-gradient(circle at bottom right, rgba(59,130,246,0.05), transparent 40%),
  linear-gradient(160deg, #ffffff 0%, #f0f4ff 100%);
```

---

## Components

### Buttons

```css
/* Primary — gradient fill */
.primary-button {
  background: linear-gradient(135deg, var(--accent), var(--accent-strong));
  color: white;
  font-weight: 700;
  border-radius: var(--radius-sm);
  padding: 0.9rem 1.15rem;
  box-shadow: 0 8px 24px rgba(107,127,255,0.3);
}

/* Secondary — outlined surface */
.secondary-button {
  background: var(--surface-soft);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

/* Ghost — same as secondary, used for inline actions */
.ghost-button { /* same as secondary */ }
.ghost-button--danger { color: var(--danger); }
```

Hover state: `transform: translateY(-1px)` on all buttons.

---

### Cards / Panels

All cards share a glass-morphism base:

```css
background: linear-gradient(135deg, rgba(20,27,46,0.9), rgba(30,39,60,0.85));
border: 1px solid var(--border);
backdrop-filter: blur(24px);
box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,0.05);
```

Light mode overrides to solid white with a soft indigo shadow.

Classes: `.auth-card`, `.hero-panel`, `.toolbar-panel`, `.table-panel`, `.stat-card`, `.modal-card`

---

### Status Badges

Application statuses are colour-coded consistently across web and mobile:

| Status | Colour |
|---|---|
| Applied | `#6366f1` (indigo) |
| Screening | `#f59e0b` (amber) |
| Interview | `#3b82f6` (blue) |
| Assessment | `#8b5cf6` (violet) |
| Offer | `#10b981` (green) |
| Rejected | `#ef4444` (red) |
| Withdrawn | `#6b7280` (grey) |

Badges use a semi-transparent background (`color + '30'` on mobile, `rgba` on web) with a matching border.

---

### Forms / Inputs

```css
.auth-input, .tool-textarea, .modal-form input {
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface-soft);
  color: var(--text);
  padding: 0.92rem 1rem;
}

/* Focus ring */
:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 4px var(--accent-glow);
  outline: none;
}
```

---

### File Upload Zone

```css
.file-upload-zone {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  border: 2px dashed var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface-soft);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.file-upload-zone:hover {
  border-color: var(--accent);
  background: rgba(107,127,255,0.05);
}
```

States: default → hover → uploading (⏳) → success (✅ filename + char count)

---

### Score Ring

Used in ATS Checker and Resume Optimizer:

```tsx
<svg viewBox="0 0 100 100">
  {/* Track */}
  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-strong)" strokeWidth="10" />
  {/* Fill — circumference = 2π×42 ≈ 263.9 */}
  <circle cx="50" cy="50" r="42" fill="none"
    stroke={scoreColor} strokeWidth="10"
    strokeDasharray={`${score * 2.639} 263.9`}
    strokeLinecap="round"
    transform="rotate(-90 50 50)"
    style={{ transition: "stroke-dasharray 1s ease" }} />
</svg>
```

Colour thresholds: `≥75` → `--success`, `≥55` → `#ffc454`, `<55` → `--danger`

---

### Keyword Tags

```css
.keyword-tag--matched {
  background: rgba(74,222,128,0.15);
  color: var(--success);
  border: 1px solid rgba(74,222,128,0.3);
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.6rem;
}

.keyword-tag--missing {
  background: rgba(248,113,113,0.12);
  color: var(--danger);
  border: 1px solid rgba(248,113,113,0.25);
}
```

---

### Auth Shell (login / register)

Two-column layout: hero left (1.2fr), form panel right (0.95fr).

```css
.auth-shell {
  display: grid;
  min-height: 100vh;
  grid-template-columns: 1.2fr 0.95fr;
}
```

On mobile: hero is hidden, form takes full width.

---

### Dashboard Header

Sticky header with brand, nav tabs, and user actions.

**Desktop:** single flex row — brand | tabs (centred) | actions  
**Tablet portrait + mobile:** CSS grid — brand top-left, actions top-right, tabs second row full-width with horizontal scroll

```css
@media (max-width: 1024px) and (orientation: portrait), (max-width: 768px) {
  .dashboard-header {
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: auto auto;
  }
  .dashboard-tabs { grid-column: 1 / -1; overflow-x: auto; }
}
```

---

### Tool Split Layout

Two-column layout for AI tool pages (input left, results right):

```css
.tool-split-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  align-items: start;
}

/* Results panel sticks while scrolling */
.tool-panel--results {
  position: sticky;
  top: 80px;
  max-height: calc(100vh - 100px);
  overflow-y: auto;
}
```

Collapses to single column on tablet and mobile.

---

### Mobile Application Card

Replaces the Ant Design table on screens under 768px:

```
┌─────────────────────────────────────┐
│ Company Name            [Status]    │
│ Role title                          │
│ 📅 2026-06-01   📍 Berlin           │
│ [Edit] [Delete] [CV] [CL]           │
└─────────────────────────────────────┘
```

---

## Responsive Breakpoints

| Breakpoint | Target |
|---|---|
| `max-width: 480px` | Small phones (iPhone SE) |
| `max-width: 768px` | Phones |
| `max-width: 1024px` | Tablets |
| `max-width: 900px` + `landscape` | Phones in landscape |
| `max-width: 667px` + `landscape` | Small phones in landscape |
| `min-width: 769px` + `max-width: 1024px` | Tablets only (table font/scroll fixes) |

---

## Landing Page

| Section | Description |
|---|---|
| Nav | Sticky, blur backdrop, brand left, Sign in + CTA right |
| Hero | Centred, gradient title, badge pill, stat cards, two CTA buttons |
| Features | 3-column grid (2 on tablet, 1 on mobile), icon + title + description |
| CTA | Full-width, radial gradient background, two buttons |
| Footer | Brand left, copyright right |

---

## Animations

| Name | Usage |
|---|---|
| `pulse` | Route loader, results loading state |
| `slideInDown` | Auth banners (error / success) |
| `spin` | Button loading spinner |
| Score ring fill | CSS `transition: stroke-dasharray 1s ease` |
| Button hover | `transform: translateY(-1px)` |
| Card hover | `transform: translateY(-3px)` on landing feature cards |

---

## AI Tool Pages — Pattern

All three tools follow the same pattern:

```
Left panel (tool-panel--input)
  ├── Tool header (emoji + title + description)
  ├── Form fields
  │   ├── File upload zone (PDF) or textarea (paste)
  │   └── Job description textarea
  ├── Error banner (if any)
  └── Submit button (with spinner while loading)

Right panel (tool-panel--results)
  ├── Empty state (icon + prompt text)
  ├── Loading state (pulse + hint text)
  └── Results (score ring + keywords + suggestions)
```

---

## Google Sign-In Button

```css
.google-button {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border: 1px solid var(--border-strong);
  background: var(--surface-soft);
  border-radius: var(--radius-sm);
  font-weight: 600;
}
.google-button:hover {
  border-color: #4285F4;
  background: rgba(66,133,244,0.06);
}
```

Sits below the email/password form, separated by an `.auth-divider` with "or continue with" text.

---

## File Structure Reference

```
app/globals.css          — all web styles (~10,000 lines)
mobile/constants/theme.ts — mobile design tokens
components/
  auth-form.tsx          — login/register/Google OAuth
  dashboard-app.tsx      — main dashboard (table + mobile cards)
  dashboard-header.tsx   — sticky navigation header
app/tools/
  ats-checker/page.tsx
  resume-builder/page.tsx
  cover-letter/page.tsx
app/page.tsx             — landing page
```
