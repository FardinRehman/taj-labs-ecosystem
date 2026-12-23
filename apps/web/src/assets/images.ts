/**
 * Bundled brand image registry. Primary source: static files in
 * public/images/ (served by Vercel / any static host), all derived from the
 * official TAJ LABS logo in brand/taj-labs-logo.jpg — see
 * brand/generate_brand_assets.py. Key images also carry a base64 data-URI
 * fallback (src/assets/fallbacks.ts, lazy-loaded) so a UTF-8-only source
 * snapshot (no binary files) still builds and renders standalone —
 * SmartImg swaps to the fallback if the static file fails to load.
 */
export interface BundledImage { src: string; fallbackKey?: string; alt: string }

export const images = {
  logo: { src: '/images/logo.png', fallbackKey: 'logo', alt: 'TAJ LABS TL logo mark' },
  logoFull: { src: '/images/logo-full.png', fallbackKey: 'logoFull', alt: 'TAJ LABS — Build, Explore, Innovate' },
  appIcon: { src: '/images/app-icon.png', fallbackKey: 'appIcon', alt: 'TAJ LABS app icon' },
  brandHome: { src: '/images/brand-home.jpg', fallbackKey: 'brandHome', alt: 'TAJ LABS brand visual — Home' },
  brandExplore: { src: '/images/brand-explore.jpg', fallbackKey: 'brandExplore', alt: 'TAJ LABS brand visual — Explore' },
  brandProject: { src: '/images/brand-project.jpg', fallbackKey: 'brandProject', alt: 'TAJ LABS brand visual — Project' },
  brandDownloads: { src: '/images/brand-downloads.jpg', fallbackKey: 'brandDownloads', alt: 'TAJ LABS brand visual — Downloads' },
  brandFavorites: { src: '/images/brand-favorites.jpg', alt: 'TAJ LABS brand visual — Favorites' },
  brandProfile: { src: '/images/brand-profile.jpg', alt: 'TAJ LABS brand visual — Profile' },
  brandSplash: { src: '/images/brand-splash.jpg', fallbackKey: 'brandSplash', alt: 'TAJ LABS — Your Projects. One Ecosystem.' },
  brandEcosystem: { src: '/images/brand-ecosystem.jpg', fallbackKey: 'brandEcosystem', alt: 'TAJ LABS brand visual — One ecosystem' },
  brandAdmin: { src: '/images/brand-admin.jpg', fallbackKey: 'brandAdmin', alt: 'TAJ LABS brand visual — Admin Control Center' },
  brandSync: { src: '/images/brand-sync.jpg', alt: 'TAJ LABS brand visual — Shared content' },
  brandDownload: { src: '/images/brand-download.jpg', alt: 'TAJ LABS brand visual — Get the app' },
} satisfies Record<string, BundledImage>;

export type ImageKey = keyof typeof images;
