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
2. **Appwrite is the live source of truth** (Singapore region, database `taj_labs`): public pages/app read published content from it, admin edits diff-sync to it, feedback/suggestions land in the admin inbox. Public client values are committed in `apps/web/.env.production` / `apps/mobile/.env` and as code defaults — they are not secrets; no API key ever ships in client code.
3. The bundled seed remains the offline fallback everywhere; favorites/collections need no login. First-time setup: create the admin user in the Appwrite console (Auth → create user → add label `admin`), sign in at `/admin`, then Settings → Shared Content & Sync → **Import seed to Appwrite** once.

## Admin first run

Open `/admin` and sign in with the Appwrite admin account (email `fardinrehman63@gmail.com`, label `admin`). No public registration, no hardcoded password.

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

Deploy `apps/web` (its `vercel.json` sets the Vite build, SPA rewrites, APK/image headers). Appwrite public values ship in `apps/web/.env.production`; Vercel env vars can override them.

## Snapshot note

This repository was pushed as a UTF-8 text snapshot: `node_modules`, `dist`, `.env*` (except `.env.example`, web `.env.production` and mobile `.env`, which hold only public Appwrite IDs), and binary files (PNG/JPG images, APK, Gradle wrapper jar, keystores) are excluded. Key web images have lazy base64 fallbacks in `apps/web/src/assets/fallbacks.ts` so the site still renders from source alone; mobile icon/splash PNGs live in the local workspace copy of `apps/mobile/assets`.
