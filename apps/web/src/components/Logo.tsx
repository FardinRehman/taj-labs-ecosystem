/**
 * Original FR-inspired technical monogram (inline SVG, scalable).
 * Geometric F stem with an R bowl/leg cut, in the blue→violet gradient.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="TAJ LABS logo">
      <defs>
        <linearGradient id="taj-logo-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#648BFF" />
          <stop offset="0.5" stopColor="#8292FF" />
          <stop offset="1" stopColor="#8058EF" />
        </linearGradient>
      </defs>
      {/* F stem + arms */}
      <path d="M14 8h26v9H24v8h13v9H24v22h-10z" fill="url(#taj-logo-grad)" />
      {/* R bowl + diagonal leg */}
      <path
        d="M34 8h8a13 13 0 0 1 7.6 23.4L56 56H44.5L38 35.5h-4V8zm7 9v9.5h1a4.75 4.75 0 0 0 0-9.5h-1z"
        fill="url(#taj-logo-grad)"
        opacity="0.92"
      />
    </svg>
  );
}

export function LogoLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark size={compact ? 34 : 42} />
      <div className="leading-tight">
        <div className="text-[15px] font-bold tracking-[0.18em] text-taj-ink">TAJ LABS</div>
        <div className="text-[10px] font-medium tracking-[0.14em] text-taj-muted uppercase">
          Admin Control Center
        </div>
      </div>
    </div>
  );
}
