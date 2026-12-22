# TAJ LABS — Android Application

Premium Android app for the Taj Labs personal developer ecosystem: discover,
explore, download and follow software projects.

**Tagline:** Your Projects. One Ecosystem. · **Principle:** Manage once. Publish everywhere.

- Display name: **TAJ LABS**
- Android package: `com.tajlabs.app` (changeable in `app.json` before first release — do not change it after publishing)
- Design: light Apple-inspired liquid glass (matte/frosted expo-blur),
  soft white/icy-blue surfaces, logo-blue accent (`#1296E8` / `#0B5ED7` /
  `#073B7A`), floating glass bottom navigation (Home, Explore, Downloads,
  Favorites, Profile), official TL logo (regenerate all brand PNGs from
  `brand/taj-labs-logo.jpg` with `python3 brand/generate_brand_assets.py`
  from the repo root, or `python3 scripts/generate-brand-assets.py` here).
- Appearance: System / Light / Dark (Settings → Appearance, quick toggle on
  Profile), persisted in AsyncStorage preferences; dark is deep-navy matte
  glass (expo-blur tint switches with the scheme), logo on a frosted chip.

## Stack

React Native + Expo (SDK 58) + TypeScript + Expo Router, AsyncStorage,
Expo FileSystem/Linking/IntentLauncher, expo-blur, expo-linear-gradient,
react-native-reanimated (installed), Lucide icons. Backend: the shared
**Appwrite** project (single source of truth with the Admin Control Center and
website), Cloudflare R2 for media URLs, GitHub Releases for binaries.
No Firebase/Supabase or competing backend.

## Run it

```bash
npm install
npm start            # then press "a" for Android, or scan with Expo Go
npm run typecheck    # tsc --noEmit
npm run export:android
```

Expo Go works for UI development. Features that need native behaviour beyond
Expo Go (APK install intents, production splash/icon behaviour) need a
development build:

```bash
npx eas-cli@latest build --profile development --platform android
# or locally, with Android Studio installed:
npx expo run:android
```

## Production builds (EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android     # installable APK
npx eas-cli@latest build --profile production --platform android  # AAB for Google Play
```

Profiles live in `eas.json`. Signing credentials are managed by EAS; never
commit keystores or passwords.

## Configuration — Appwrite / R2 / GitHub Releases

Copy `.env.example` to `.env` and fill in **public** values only:

```bash
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=
EXPO_PUBLIC_APPWRITE_DATABASE_ID=
```

Collection ID overrides are optional; defaults match the Admin Control Center
contracts in `src/services/appwrite/contracts.ts` (identical to
`taj-labs-admin-control-center/src/services/appwrite/contracts.ts`).

Rules that must hold:

- **Never** put an Appwrite server API key, Cloudflare R2 secret or GitHub
  token in `.env`, code or the app bundle. Only the public project/database
  identifiers belong here.
- Inspect and reuse the existing TAJ LABS Appwrite schema before creating
  anything; do not create duplicate tables or run destructive migrations
  without approval.
- Backend permissions enforce the model: public read for **published**
  projects/releases/announcements only; feedback/suggestions public-create
  only; everything else admin-only. The app also filters unpublished records
  client-side as a second line of defence.
- Project media (logos, thumbnails, screenshots) is served from public
  Cloudflare R2 URLs stored on the records; binaries are GitHub Releases
  asset URLs stored on release files. The app never invents projects,
  metrics or download links.
- Add the app's origin/package to the Appwrite project's platforms list as
  required by your Appwrite setup, and verify the REST paths in
  `src/services/appwrite/repository.ts` against your Appwrite version
  (TablesDB vs Databases naming) when connecting.

Until Appwrite is configured the app shows honest empty/configuration states.
A clearly-labelled **Preview content** toggle in Settings (off by default)
shows generic sample projects marked "Sample" from the isolated
`src/data/preview.ts` module so the design can be reviewed populated; sample
content has no download links and is never presented as real.

## What Fardin must supply securely

1. Appwrite endpoint, project ID and database ID (public values, via `.env`).
2. Confirmation of the existing schema/collection IDs to reuse.
3. Backend permission setup in Appwrite (published-only public read, etc.).
4. Public R2 base URL / media URLs as stored on records.
5. GitHub Releases asset URLs as registered in the Admin Control Center.
6. EAS/Expo account access for production builds, and a Google Play developer
   account for submission. Secrets go through EAS/Appwrite consoles, never chat.

## Architecture

```
src/app/            Expo Router routes: splash gate, onboarding, (tabs)
                    Home/Explore/Downloads/Favorites/Profile, project/[id],
                    releases, collections, announcements, feedback, settings
src/components/     Liquid-glass UI kit (glass card, search, chips, project
                    card, empty/skeleton states, logo, wave background), Screen
src/store/          AppStore: content loading + cache, onboarding, favorites,
                    collections, recently viewed, downloads, preferences
src/services/appwrite/  Config (env only), schema contract, REST repository
src/data/           Seed categories; isolated sample preview content
src/theme/          Centralised design tokens
src/types/          Shared contracts mirroring the Admin Control Center
scripts/            Brand asset generator (delegates to brand/generate_brand_assets.py)
assets/             Icon, adaptive icon layers, monochrome, splash, logos
```

Local behaviour: onboarding completion, favorites, collections, recently
viewed, download records and preferences persist in AsyncStorage; published
content is cached for offline viewing with an offline banner and retry.
Downloads use Expo FileSystem with progress; Android APKs install only via
Android's system installer with user confirmation (never silently), and
Windows files are labelled and never offer an Android install action.

## Testing notes

Verified in this workspace: `npm install`, `npm run typecheck` (no errors),
and `npx expo export --platform android` (bundle succeeds). No physical-device
test or APK/AAB build has been performed yet — do a development-build pass on
a real Android device (navigation, downloads, APK install flow, unknown-apps
permission, back behaviour, small/large screens, reduced motion) before release.

## Known limitations

- Live content, feedback submission and suggestions activate once Appwrite is
  configured; until then they show configuration states.
- Download progress/resume is per-session; interrupted downloads are marked
  failed on restart with a retry action.
- Push notifications are a preference toggle only; wiring Expo Notifications
  to release/announcement events is a production follow-up.
- Privacy policy / terms URLs are placeholders in Settings until published.
