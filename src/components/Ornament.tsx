/** Sehr zurückhaltendes keltisches Ornament (stilisierte Triquetra) als Trenner. */
export function Triquetra({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4">
      <path d="M50 12 C 78 40, 78 70, 50 82 C 22 70, 22 40, 50 12 Z" />
      <path d="M17 70 C 30 34, 58 22, 84 40 C 80 68, 50 84, 17 70 Z" transform="rotate(0 50 50)" />
      <path d="M83 70 C 70 34, 42 22, 16 40 C 20 68, 50 84, 83 70 Z" />
      <circle cx="50" cy="55" r="22" strokeWidth="2.5" opacity=".7" />
    </svg>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-gold/80 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/60" />
      <Triquetra className="h-5 w-5" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/60" />
    </div>
  );
}

/** Feines Flechtband als Hintergrundmuster (für Footer & Akzente). */
export function KnotPattern({ className = "" }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id="knot" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M0 24 Q12 0 24 24 T48 24 M0 24 Q12 48 24 24 T48 24" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#knot)" />
    </svg>
  );
}
