/**
 * Bundled image registry. Primary source: static files in public/images/
 * (served by Vercel / any static host). Key hero/screenshot images also carry
 * a base64 data-URI fallback (src/assets/fallbacks.ts, lazy-loaded) so a
 * UTF-8-only source snapshot (no binary
 * files) still builds and renders standalone — SmartImg swaps to the fallback
 * if the static file fails to load. Regenerate with the PIL script in README.
 */
export interface BundledImage { src: string; fallbackKey?: string; alt: string }


export const images = {
  mobileHome: { src: '/images/mobile-home.jpg', fallbackKey: 'mobileHome', alt: 'TAJ LABS Android app — Home screen (concept screenshot)' },
  mobileExplore: { src: '/images/mobile-explore.jpg', fallbackKey: 'mobileExplore', alt: 'TAJ LABS Android app — Explore screen (concept screenshot)' },
  mobileDetails: { src: '/images/mobile-details.jpg', fallbackKey: 'mobileDetails', alt: 'TAJ LABS Android app — Project details screen (concept screenshot)' },
  mobileDownloads: { src: '/images/mobile-downloads.jpg', fallbackKey: 'mobileDownloads', alt: 'TAJ LABS Android app — Downloads screen (concept screenshot)' },
  mobileSplash: { src: '/images/mobile-splash.jpg', fallbackKey: 'mobileSplash', alt: 'TAJ LABS Android app — splash screen with FR monogram (concept screenshot)' },
  mobileReleases: { src: '/images/mobile-releases.jpg', alt: 'TAJ LABS Android app — Releases screen (concept screenshot)' },
  mobileFavorites: { src: '/images/mobile-favorites.jpg', alt: 'TAJ LABS Android app — Favorites screen (concept screenshot)' },
  mobileAnnouncements: { src: '/images/mobile-announcements.jpg', alt: 'TAJ LABS Android app — Announcements screen (concept screenshot)' },
  mobileProfile: { src: '/images/mobile-profile.jpg', alt: 'TAJ LABS Android app — Profile screen (concept screenshot)' },
  mobileOnboarding: { src: '/images/mobile-onboarding.jpg', alt: 'TAJ LABS Android app — onboarding screen (concept screenshot)' },
  adminDashboard: { src: '/images/admin-dashboard.jpg', fallbackKey: 'adminDashboard', alt: 'TAJ LABS Admin Control Center — dashboard (concept screenshot)' },
  adminProjects: { src: '/images/admin-projects.jpg', alt: 'TAJ LABS Admin Control Center — projects (concept screenshot)' },
  adminReleases: { src: '/images/admin-releases.jpg', alt: 'TAJ LABS Admin Control Center — releases (concept screenshot)' },
  adminClosing: { src: '/images/admin-closing.jpg', alt: 'TAJ LABS Admin Control Center — Manage once. Publish everywhere.' },
  screenBoard: { src: '/images/screen-board.jpg', alt: 'TAJ LABS mobile screen board (concept)' },
  adminBoard: { src: '/images/admin-board.jpg', alt: 'TAJ LABS Admin Control Center screen board (concept)' },
  logo: { src: '/images/logo.png', fallbackKey: 'logo', alt: 'TAJ LABS FR monogram logo' },
  appIcon: { src: '/images/app-icon.png', alt: 'TAJ LABS app icon' },
} satisfies Record<string, BundledImage>;

export type ImageKey = keyof typeof images;
