# TAJ LABS — Web (public website + APK download + Admin Control Center)

> **Your Projects. One Ecosystem.** · **Manage once. Publish everywhere.**

One React app serving the whole web side of Fardin Rehman's TAJ LABS ecosystem:
the public website, the Android APK download page, and the private Admin
Control Center — all reading **one shared content model** with the mobile app.
Light Apple-inspired liquid-glass identity (matte/frosted blur): soft
white/icy-blue surfaces, logo-blue accent (`#0B5ED7` / `#1296E8`), official
TL logo, floating glass navigation. Light + dark themes everywhere (public
site and admin): toggle in the header/admin topbar/login, persisted in
localStorage (`taj-labs-theme`), system preference on first visit, applied
before first paint by an inline script in `index.html`; dark is deep-navy
matte glass with the logo on a frosted light chip.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Hero with phone-frame screenshots, features, published-project showcase, how the ecosystem connects, download CTA |
| `/projects` | Published projects only, with search + category filter |
| `/project/taj-labs` | Project detail: features, screenshot gallery, release history, download |
| `/download` | APK download (v1.0.0, `com.tajlabs.app`), honest availability check, 5-step install guide incl. allow-install permission |
| `/privacy` | Privacy policy matching actual behaviour (localStorage, no tracking/analytics beacons) |
| `/terms` | Terms of use, incl. direct-APK terms |
| `/support` | Contact (`fardinrehman63@gmail.com`), FAQ, feedback form into the admin inbox |
| `/admin` (+ `/admin/projects`, `/admin/releases`, …) | Admin Control Center: dashboard, projects, releases, media, categories, technologies, announcements, feedback/suggestions, analytics (real local counts only), audit logs, settings |

Routing is a tiny history-API router (`src/app/router.tsx`, no extra deps).
`vercel.json` rewrites non-file paths to `/index.html` (excluding
`/downloads/`, `/images/`, `/assets/`), so deep links work in production;
`vite preview` does the same locally. The admin bundle (incl. the Appwrite
SDK) is lazy-loaded only on `/admin` routes.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # TypeScript strict check
npm run build      # production build into dist/
npm run preview    # serve the production build (SPA fallback included)
```

## Admin first-run (Super Admin setup)

1. Open **`/admin`** on the deployed site (or locally).
2. First visit shows **first-time setup** for `fardinrehman63@gmail.com`
   (pre-filled, locked — no public registration, no default/hardcoded password).
3. Choose a password (≥ 10 characters), confirm it, and enter. Only a
   **salted SHA-256 hash** (WebCrypto, iterated) is stored in that browser's
   localStorage; the password itself is never stored.
4. Later visits on that browser ask for that password. Change it in
   **Settings → Account & Security**. There is no email recovery in local
   mode: if the password is lost, clear the site's data in the browser to run
   setup again (export content first when possible — see below).

**Honest limitation:** until Appwrite is configured this is a *local-only*
lock + local content store for that browser, not server-side security. It
steps aside automatically for real Appwrite Authentication once configured.

## Content model & sync

- Canonical seed: `packages/shared/content.json`, synced to
  `src/data/content.json` here. The site + admin initialise from it (TAJ LABS
  project, 1.0.0 release, categories, technologies, announcement visible
  immediately — nothing invented, no fake metrics/downloads).
- Admin edits persist in **localStorage** and update the public pages
  immediately in the same browser. Only `published` content is public.
- **Settings → Shared Content & Sync**: export/import the shared JSON
  (move content between devices / into the mobile app), reset to the bundled
  seed, and see Appwrite env status.
- Support-form feedback and download-click counts are real local records in
  the same store (labelled as such in the UI and privacy policy).

### Enabling Appwrite live sync

Appwrite is **not configured yet** (no endpoint/Project/Database IDs). The
env-only layer lives in `src/services/appwrite/`:

1. Copy `.env.example` → `.env` locally, or set the variables in
   **Vercel → Project → Settings → Environment Variables**:
   `VITE_APPWRITE_ENDPOINT`, `VITE_APPWRITE_PROJECT_ID`,
   `VITE_APPWRITE_DATABASE_ID` (+ collection IDs if customised).
   These are public client values — **never** put an Appwrite API key, R2
   secret, GitHub token or password in any `VITE_*` variable.
2. Create the Super Admin in the Appwrite console
   (`fardinrehman63@gmail.com`, label `admin`/`super-admin`), add the site
   origin as a Web platform, and enforce backend permissions (public read of
   published records only; writes require the admin label).
3. Redeploy. Login then uses Appwrite Auth; wiring each section's
   reads/writes to `src/services/appwrite/repository.ts` is the remaining
   live-sync step once the real schema is confirmed.

## APK download

Place the real build at **`public/downloads/taj-labs.apk`** (see the README
in that folder) and redeploy. `/download` HEAD-checks the file at runtime:
while it is missing the button honestly shows “APK being prepared” (SPA
fallbacks answer `text/html`, which the check rejects); once published it
activates automatically. `vercel.json` serves `*.apk` with the Android
package content type + attachment disposition. Never commit a placeholder APK.

## Images

Official logo (`brand/taj-labs-logo.jpg`) and brand visuals composed from
it with Python/PIL (`brand/generate_brand_assets.py`) into `public/images/`
— 17 files, ~1785 KB total (logo mark + full lockup, app icon,
favicon, splash, OG image, portrait/landscape brand panels). No demo or
concept screenshots anywhere. Primary mechanism is these static files.

For a UTF-8-only source snapshot (no binaries), key logo/brand images
also carry base64 data-URI fallbacks in `src/assets/fallbacks.ts`
(~629 KB source), **lazy-loaded only if a static file fails to load**
(`SmartImg` in `src/public/shared.tsx`), so the normal bundle stays lean
(initial JS ≈ 422 KB / 131 KB gzip at last build). Registry:
`src/assets/images.ts`. Phone frames are pure CSS.

## Deploy to Vercel

1. Import the repo in Vercel; set **Root Directory** to `apps/web`
   (framework preset: Vite — `vercel.json` already sets build command,
   output `dist`, SPA rewrites, APK/image cache headers).
2. Add any `VITE_APPWRITE_*` variables (optional; site works without them).
3. Deploy. Then open `/admin` and complete Super Admin setup (above), and
   drop `taj-labs.apk` into `public/downloads/` when the build is ready.

Cloudflare Pages also works (`public/_redirects` SPA fallback included):
build `npm run build`, output `dist`.

## Structure

```
src/
  app/          Router, route table, lazy AdminApp shell
  public/       Public site: layout (floating glass nav/footer), Home,
                Projects + detail, Download, Privacy/Terms/Support/404
  components/   Login (first-run setup / local / Appwrite), Shell, Logo, UI
  features/     Admin sections + ContentSync (export/import/Appwrite status)
  data/         content.json seed + shared-model conversions (content.ts)
  assets/       Image registry + lazy base64 fallbacks
  services/     localAuth (hashed local Super Admin), appwrite/ (env-only)
  hooks/        Admin store (seed → localStorage persistence, audit, toasts)
  theme/ types/ utils/
public/
  images/       Processed real screenshots/brand images
  downloads/    taj-labs.apk goes here (placeholder README + .gitkeep)
vercel.json     SPA rewrites + APK/image headers
.env.example    Appwrite/R2/GitHub public config (no secrets)
```

## Publishing rules honoured

- Only `published` projects/releases/announcements are public.
- No invented projects, metrics, download counts or links; the only project
  is TAJ LABS itself; all imagery is the official logo / derived brand visuals.
- Analytics counts only real locally-recorded events; clicks are never
  presented as completed downloads.
- No credentials in code, env examples, logs or audit entries.
