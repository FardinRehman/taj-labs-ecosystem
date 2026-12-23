import { useEffect, useState, type ReactNode } from 'react';
import { Download, Loader2, PackageCheck, TriangleAlert } from 'lucide-react';
import type { BundledImage } from '../assets/images';
import { APK_PATH, APK_VERSION } from '../data/content';
import { useAdminStore } from '../hooks/useAdminStore';
import { uid, nowIso } from '../utils';

/** Image with base64 fallback if the static file is missing (UTF-8 snapshot). */
export function SmartImg({
  image,
  className = '',
  eager = false,
}: {
  image: BundledImage;
  className?: string;
  eager?: boolean;
}) {
  const [src, setSrc] = useState(image.src);
  return (
    <img
      src={src}
      alt={image.alt}
      loading={eager ? 'eager' : 'lazy'}
      className={className}
      onError={() => {
        if (!image.fallbackKey || src.startsWith('data:')) return;
        // Lazy chunk: base64 fallbacks only download if a static file is missing.
        void import('../assets/fallbacks').then((m) => {
          const uri = m.imageFallbacks[image.fallbackKey as string];
          if (uri) setSrc(uri);
        });
      }}
    />
  );
}

/** CSS phone frame around a brand visual. */
export function PhoneFrame({
  image,
  className = '',
  eager = false,
}: {
  image: BundledImage;
  className?: string;
  eager?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[2.2rem] border border-white/80 bg-white shadow-[0_30px_70px_rgba(11, 94, 215,0.28)] ring-1 ring-[#0b5ed7]/25 ${className}`}
    >
      <SmartImg image={image} eager={eager} className="block aspect-[9/16] w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 rounded-[2.2rem] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]" />
    </div>
  );
}

export type ApkStatus = 'checking' | 'available' | 'missing';

/**
 * Honest APK availability check: HEAD the real file. SPA fallbacks answer
 * missing paths with index.html (200, text/html), so content-type decides.
 */
export function useApkStatus(): ApkStatus {
  const [status, setStatus] = useState<ApkStatus>('checking');
  useEffect(() => {
    let cancelled = false;
    fetch(APK_PATH, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const type = res.headers.get('content-type') ?? '';
        const length = Number(res.headers.get('content-length') ?? '0');
        const looksLikeApk =
          res.ok &&
          !type.includes('text/html') &&
          (type.includes('android.package-archive') ||
            type.includes('octet-stream') ||
            type.includes('zip') ||
            length > 100_000);
        setStatus(looksLikeApk ? 'available' : 'missing');
      })
      .catch(() => {
        if (!cancelled) setStatus('missing');
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return status;
}

/** Download button that never fakes a link: disabled "being prepared" state until the APK exists. */
export function ApkDownloadButton({
  className = '',
  label,
}: {
  className?: string;
  label?: string;
}) {
  const status = useApkStatus();
  const { state, update } = useAdminStore();

  const recordClick = () => {
    // Real local count only — stored in this browser, shown in admin Analytics.
    update({
      analyticsEvents: [
        {
          id: uid(),
          type: 'download_click' as const,
          projectId: 'taj-labs',
          releaseId: 'taj-labs-1-0-0',
          platform: 'Android' as const,
          createdAt: nowIso(),
        },
        ...state.analyticsEvents,
      ].slice(0, 1000),
    });
  };

  const base =
    'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition';
  if (status === 'checking') {
    return (
      <span className={`${base} bg-white/70 text-taj-muted ${className}`} aria-live="polite">
        <Loader2 size={17} className="animate-spin" /> Checking download…
      </span>
    );
  }
  if (status === 'missing') {
    return (
      <span
        className={`${base} cursor-not-allowed bg-white/70 text-taj-muted ring-1 ring-[#0b5ed7]/30 ${className}`}
        aria-live="polite"
        title="The APK file has not been published to this site yet."
      >
        <TriangleAlert size={17} /> APK being prepared — check back shortly
      </span>
    );
  }
  return (
    <a
      href={APK_PATH}
      download="taj-labs.apk"
      onClick={recordClick}
      className={`${base} taj-gradient text-white shadow-[0_14px_34px_rgba(11, 94, 215,0.4)] hover:brightness-105 ${className}`}
    >
      <Download size={17} /> {label ?? `Download TAJ LABS APK v${APK_VERSION}`}
    </a>
  );
}

export function ApkStatusNote() {
  const status = useApkStatus();
  if (status === 'available') {
    return (
      <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
        <PackageCheck size={16} /> APK v{APK_VERSION} is published and ready to download.
      </p>
    );
  }
  if (status === 'missing') {
    return (
      <p className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600">
        <TriangleAlert size={16} /> The APK file is still being prepared for this site — the
        download button activates automatically once it is published. No placeholder link is shown.
      </p>
    );
  }
  return <p className="text-sm text-taj-muted">Checking whether the APK is published…</p>;
}

export function SectionHeading({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: ReactNode;
  body?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-[11px] font-bold tracking-[0.28em] text-taj-violet uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-taj-ink sm:text-4xl">{title}</h2>
      {body && <p className="mt-3 text-[15px] leading-relaxed text-taj-muted">{body}</p>}
    </div>
  );
}

export function PreviewBadge({ children = 'TAJ LABS — Build • Explore • Innovate' }: { children?: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-taj-violet ring-1 ring-[#0b5ed7]/30">
      {children}
    </span>
  );
}
