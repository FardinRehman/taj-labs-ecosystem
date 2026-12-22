# TAJ LABS — Ecosystem Monorepo

**Your Projects. One Ecosystem.** · Manage once. Publish everywhere.

One shared content model powering three surfaces for Fardin Rehman's personal developer ecosystem:

| Path | What it is |
| --- | --- |
| `apps/web` | Public website (`/`, `/projects`, `/project/taj-labs`, `/download`, `/privacy`, `/terms`, `/support`) **and** Admin Control Center (`/admin`) — React 19 + Vite + TypeScript, light liquid-glass design |
| `apps/mobile` | TAJ LABS Android app — Expo SDK 58 / React Native / TypeScript / Expo Router, package `com.tajlabs.app` |
| `packages/shared/content.json` | Canonical shared content seed (site, categories, technologies, projects, releases, announcements) consumed by web, admin and mobile |
| `scripts/sync-seed.mjs` | Copies the shared seed into each app (`node scripts/sync-seed.mjs`) |
| `brand/` | Official logo (`taj-labs-logo.jpg`) + `generate_brand_assets.py`, which derives every icon, splash, OG image and brand visual for web, admin and mobile |

## How content flows

1. `packages/shared/content.json` is the canonical seed — only real content (TAJ LABS itself); no invented projects, metrics or download links. All imagery is the official TAJ LABS logo (`brand/taj-labs-logo.jpg`) and brand visuals derived from it.
2. The web/admin app initialises from the seed; admin edits persist in the browser's localStorage and can be exported/imported as the same JSON shape (Admin → Settings → Shared Content & Sync).
3. The mobile app bundles the same seed and works fully locally; favorites/collections need no login.
4. **Live cross-device sync** turns on with Appwrite: set the three public values (`VITE_APPWRITE_ENDPOINT`, `VITE_APPWRITE_PROJECT_ID`, `VITE_APPWRITE_DATABASE_ID` for web; `EXPO_PUBLIC_APPWRITE_*` for mobile — see each app's `.env.example`) and redeploy/rebuild. No API keys or secrets in client code, ever. Until then, admin auth/content are local to one browser — stated honestly in the UI, privacy policy and app READMEs.

## Admin first run

Open `/admin`, email `fardinrehman63@gmail.com` is prefilled, choose a password (≥10 chars) — only a salted hash is stored locally. No public registration, no hardcoded password.

## APK download

`/download` serves `/downloads/taj-labs.apk` when the verified APK file is placed in `apps/web/public/downloads/` and the site is redeployed; until then the page honestly shows an "APK being prepared" state (runtime HEAD check, never a fake link). The APK binary itself is not stored in this Git repository snapshot (UTF-8 text only); it is delivered as a file / hosted download.

## Develop / build

```bash
node scripts/sync-seed.mjs
cd apps/web && npm install && npm run dev      # public site + /admin
cd apps/web && npm run typecheck && npm run build
cd apps/mobile && npm install && npm run typecheck
```

## Deploy (Vercel)

Deploy `apps/web` (its `vercel.json` sets the Vite build, SPA rewrites, APK/image headers). Set the `VITE_APPWRITE_*` env vars in Vercel when Appwrite values are available.

## Snapshot note

This repository was pushed as a UTF-8 text snapshot: `node_modules`, `dist`, `.env*` (except `.env.example`), and binary files (PNG/JPG images, APK, Gradle wrapper jar, keystores) are excluded. Key web images have lazy base64 fallbacks in `apps/web/src/assets/fallbacks.ts` so the site still renders from source alone; mobile icon/splash PNGs live in the local workspace copy of `apps/mobile/assets`.
