import { useState } from 'react';

/**
 * Official TAJ LABS logo (supplied by Fardin, 2026-12-23): blue TL
 * monogram with Taj dome silhouette and orbit swoosh. Static files live in
 * public/images/ (derived by brand/generate_brand_assets.py from
 * brand/taj-labs-logo.jpg); a lazy base64 fallback covers UTF-8-only
 * source snapshots where the binary files are missing.
 */
function LogoImg({
  src,
  fallbackKey,
  alt,
  size,
  className = '',
}: {
  src: string;
  fallbackKey: string;
  alt: string;
  size?: number;
  className?: string;
}) {
  const [current, setCurrent] = useState(src);
  return (
    <img
      src={current}
      alt={alt}
      width={size}
      height={size}
      style={size ? { width: size, height: size } : undefined}
      className={`taj-logo-img shrink-0 object-contain ${className}`}
      onError={() => {
        if (current.startsWith('data:')) return;
        void import('../assets/fallbacks').then((m) => {
          const uri = m.imageFallbacks[fallbackKey];
          if (uri) setCurrent(uri);
        });
      }}
    />
  );
}

/** Mark only (TL + dome + swoosh) — headers, sidebar, small slots. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <LogoImg
      src="/images/logo.png"
      fallbackKey="logo"
      alt="TAJ LABS logo"
      size={size}
    />
  );
}

/** Full lockup (mark + TAJ LABS + BUILD • EXPLORE • INNOVATE). */
export function LogoFull({ size = 160, className = '' }: { size?: number; className?: string }) {
  return (
    <LogoImg
      src="/images/logo-full.png"
      fallbackKey="logoFull"
      alt="TAJ LABS — Build, Explore, Innovate"
      size={size}
      className={className}
    />
  );
}

export function LogoLockup({ compact = false }: { compact?: boolean }) {
  if (compact) return <LogoMark size={38} />;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <LogoMark size={44} />
      <div className="min-w-0 leading-tight">
        <div className="text-[15px] font-bold tracking-[0.18em] text-taj-ink">TAJ LABS</div>
        <div className="truncate text-[10px] font-medium tracking-[0.14em] text-taj-muted uppercase">
          Admin Control Center
        </div>
      </div>
    </div>
  );
}
