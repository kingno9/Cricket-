export function CricketBetLogoMark({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Dynamic batter silhouette */}
      <circle cx="29" cy="12" r="4.8" fill="#0a2463" />
      <path
        d="M27.2 17.5C24.5 19.2 21.8 22.8 20.5 26.2L16.2 35.6C15.6 36.8 16.4 38.2 17.8 38.2H20.3L24.8 30.8L28.6 37.8L26.2 44.8H30.2L34.4 35.8C34.9 34.7 34.7 33.4 34 32.5L29.6 26.8L31.4 23.4L36.8 26.6C37.9 27.2 39.2 26.7 39.6 25.5L40.8 21.5L36.8 21.8L32.8 18.2C31.3 16.9 29 16.5 27.2 17.5Z"
        fill="#0a2463"
      />
      {/* Raised cricket bat */}
      <path
        d="M39.5 21.5L51.5 6.8C52.1 6.1 53.1 6.1 53.7 6.6L55.2 7.8C55.8 8.3 55.9 9.2 55.3 9.9L43.2 24.4L39.5 21.5Z"
        fill="#0a2463"
      />
      <rect
        x="36"
        y="24"
        width="3.2"
        height="7"
        rx="1.2"
        transform="rotate(-38 36 24)"
        fill="#0b57f5"
      />
      {/* Dynamic motion swoosh */}
      <path
        d="M6.5 41.5C9.5 46.8 19.5 48.2 30.5 44.5C41.2 40.9 50.8 33.5 55.5 26.2C49.5 36.2 39 45.2 26.8 49C16 52.4 7.2 49.8 6.5 41.5Z"
        fill="#0b57f5"
      />
      <path
        d="M11 38.2C14.2 41.2 20.5 41.8 27.2 39.4C22 43.2 14.5 44.8 11 38.2Z"
        fill="#0a2463"
      />
    </svg>
  );
}

export function TeamFlag({
  code,
  name,
  size = 56,
}: {
  code: string;
  name: string;
  size?: number;
}) {
  const s = `${size}px`;
  const wrapperClass =
    'rounded-full overflow-hidden shrink-0 shadow-[0_3px_10px_rgba(15,42,95,0.16)] border border-slate-200/80 bg-white flex items-center justify-center';

  if (code === 'IN') {
    return (
      <div className={wrapperClass} style={{ width: s, height: s }} aria-label={`${name} flag`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="21.4" y="0" fill="#FF9933" />
          <rect width="64" height="21.4" y="21.3" fill="#FFFFFF" />
          <rect width="64" height="21.4" y="42.6" fill="#138808" />
          <circle cx="32" cy="32" r="7.5" fill="none" stroke="#000080" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="1.8" fill="#000080" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x2 = 32 + Math.cos(angle) * 7.2;
            const y2 = 32 + Math.sin(angle) * 7.2;
            const x1 = 32 - Math.cos(angle) * 7.2;
            const y1 = 32 - Math.sin(angle) * 7.2;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#000080"
                strokeWidth="0.85"
              />
            );
          })}
        </svg>
      </div>
    );
  }

  if (code === 'AU') {
    return (
      <div className={wrapperClass} style={{ width: s, height: s }} aria-label={`${name} flag`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#00008B" />
          {/* Canton Union Jack */}
          <g clipPath="url(#au-canton)">
            <defs>
              <clipPath id="au-canton">
                <rect x="0" y="0" width="32" height="32" />
              </clipPath>
            </defs>
            <path d="M0 0L32 32M32 0L0 32" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M0 0L32 32M32 0L0 32" stroke="#CC142B" strokeWidth="2.8" />
            <path d="M16 0V32M0 16H32" stroke="#FFFFFF" strokeWidth="9" />
            <path d="M16 0V32M0 16H32" stroke="#CC142B" strokeWidth="5.2" />
          </g>
          {/* Commonwealth star & Southern Cross */}
          <circle cx="16" cy="48" r="4.2" fill="#FFFFFF" />
          <circle cx="46" cy="18" r="2.1" fill="#FFFFFF" />
          <circle cx="52" cy="29" r="2.2" fill="#FFFFFF" />
          <circle cx="40" cy="31" r="2.2" fill="#FFFFFF" />
          <circle cx="47" cy="44" r="2.8" fill="#FFFFFF" />
          <circle cx="52" cy="37" r="1.4" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  if (code === 'GB') {
    return (
      <div className={wrapperClass} style={{ width: s, height: s }} aria-label={`${name} flag`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#FFFFFF" />
          <rect x="25" y="0" width="14" height="64" fill="#CE1124" />
          <rect x="0" y="25" width="64" height="14" fill="#CE1124" />
        </svg>
      </div>
    );
  }

  if (code === 'ZA') {
    return (
      <div className={wrapperClass} style={{ width: s, height: s }} aria-label={`${name} flag`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="32" y="0" fill="#DE3831" />
          <rect width="64" height="32" y="32" fill="#002395" />
          <polygon points="0,8 28,32 0,56" fill="#000000" />
          <path d="M0 0L28 24H64V40H28L0 64V52L20 32L0 12Z" fill="#FFFFFF" />
          <path d="M0 4L26 26H64V38H26L0 60V50L22 32L0 14Z" fill="#007A4D" />
        </svg>
      </div>
    );
  }

  if (code === 'PK') {
    return (
      <div className={wrapperClass} style={{ width: s, height: s }} aria-label={`${name} flag`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#01411C" />
          <rect width="16" height="64" fill="#FFFFFF" />
          <circle cx="40" cy="32" r="13" fill="#FFFFFF" />
          <circle cx="44" cy="29" r="11" fill="#01411C" />
          <polygon points="48,21 49.5,25.5 54,25.5 50.3,28 51.8,32.5 48,29.8 44.2,32.5 45.7,28 42,25.5 46.5,25.5" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  if (code === 'NZ') {
    return (
      <div className={wrapperClass} style={{ width: s, height: s }} aria-label={`${name} flag`}>
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#00247D" />
          <g>
            <path d="M0 0L32 32M32 0L0 32" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M16 0V32M0 16H32" stroke="#FFFFFF" strokeWidth="8" />
            <path d="M16 0V32M0 16H32" stroke="#CC142B" strokeWidth="4.5" />
          </g>
          <circle cx="46" cy="20" r="2.6" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="53" cy="31" r="2.6" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="40" cy="32" r="2.6" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="47" cy="46" r="3" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
        </svg>
      </div>
    );
  }

  const palette: Record<string, string> = {
    MC: 'from-sky-400 to-sky-600',
    AR: 'from-red-500 to-red-700',
    RM: 'from-slate-100 to-indigo-100 !text-[#0a1833]',
    FB: 'from-blue-700 to-red-600',
    ES: 'from-red-600 to-amber-500',
    IT: 'from-emerald-600 to-red-600',
    LA: 'from-purple-700 to-amber-500',
    BO: 'from-emerald-600 to-emerald-800',
  };

  return (
    <div
      className={`${wrapperClass} bg-gradient-to-br ${palette[code] || 'from-[#0b57f5] to-[#0a2463]'} text-white font-display font-bold tracking-tight`}
      style={{ width: s, height: s, fontSize: Math.max(12, Math.round(size * 0.3)) }}
      aria-label={`${name} badge`}
    >
      {code}
    </div>
  );
}

export function TrophyEmblem({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="trophy-gold" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <path
        d="M9 6H23V12.5C23 16.642 19.866 20 16 20C12.134 20 9 16.642 9 12.5V6Z"
        fill="url(#trophy-gold)"
      />
      <path
        d="M9 8H5.5C5.5 11.5 6.8 14 9.5 14.5M23 8H26.5C26.5 11.5 25.2 14 22.5 14.5"
        stroke="#D97706"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="13.8" y="19.5" width="4.4" height="5" fill="#D97706" />
      <rect x="10" y="24.5" width="12" height="3.2" rx="1.6" fill="url(#trophy-gold)" />
      <path d="M12.5 8.5V12.5" stroke="#FEF9C3" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
