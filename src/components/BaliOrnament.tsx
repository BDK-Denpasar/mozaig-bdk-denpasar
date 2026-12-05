interface LogoProps {
  className?: string;
}

export const BRAND_ASSETS = {
  kemenag: '/assets/aistudio/Screenshot_2026-11-28-16-37-57-138_com.miui.gallery_3081b226.jpg',
  bdkBisa: '/assets/aistudio/Screenshot_2026-11-28-16-38-06-868_com.miui.gallery_17449da3.jpg',
  gedungBdk: '/assets/aistudio/IMG_20261128_163652_84a71374.jpg',
} as const;

/**
 * Official Kementerian Agama RI (Ikhlas Beramal) pentagon emblem.
 * Uses the attached local asset directly, center-cropped to the 1080x1080
 * artwork region (excluding phone gallery chrome) and masked to the exact
 * gold pentagon silhouette.
 */
export function KemenagLogo({ className = 'w-11 h-11' }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 aspect-square drop-shadow-[0_1px_2px_rgba(0,0,0,0.32)] ${className}`}
    >
      <span className="w-full h-full overflow-hidden kemenag-pentagon-clip translate-y-[2.5%] block">
        <img
          src={BRAND_ASSETS.kemenag}
          alt="Logo Kementerian Agama RI - Ikhlas Beramal"
          className="w-full h-full object-cover object-center select-none"
          draggable={false}
        />
      </span>
    </span>
  );
}

/**
 * Official BDK Denpasar BISA (Berbudaya, Inovatif, Sinergi, Akuntabel) emblem.
 * Circular badge clipped tightly to the outer silver metallic rim.
 */
export function BdkBisaLogo({ className = 'w-12 h-12' }: LogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 aspect-square rounded-full overflow-hidden bg-white ring-1 ring-[#D8E1DB] shadow-xs ${className}`}
    >
      <img
        src={BRAND_ASSETS.bdkBisa}
        alt="Logo BDK Denpasar BISA - Berbudaya Inovatif Sinergi Akuntabel"
        className="w-full h-full object-cover object-center scale-[1.18] translate-y-[2.6%] select-none"
        draggable={false}
      />
    </span>
  );
}

interface PatternProps {
  className?: string;
}

/**
 * Ultra-subtle repeating Balinese geometric ukiran/patra ornament for
 * official green header/footer surfaces (kept very low opacity for legibility).
 */
export function BaliHeaderOverlay({ className = 'w-full h-full' }: PatternProps) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="baliUkiranSubtle"
          x="0"
          y="0"
          width="48"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 12H10L16 6L24 12L32 6L38 12H48"
            stroke="#D4AF37"
            strokeWidth="0.9"
            fill="none"
          />
          <path
            d="M10 12L16 18L24 12L32 18L38 12"
            stroke="#D4AF37"
            strokeWidth="0.7"
            fill="none"
          />
          <path
            d="M24 2L27 5L24 8L21 5Z"
            stroke="#FFFFFF"
            strokeWidth="0.55"
            fill="none"
          />
          <circle cx="24" cy="12" r="1.2" fill="#D4AF37" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#baliUkiranSubtle)" />
    </svg>
  );
}

/**
 * Hairline Balinese geometric gold frieze line.
 */
export function BaliGoldFrieze({ className = 'w-full h-1.5' }: PatternProps) {
  return (
    <svg
      className={className}
      preserveAspectRatio="none"
      viewBox="0 0 600 6"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern id="baliGoldLine" x="0" y="0" width="24" height="6" patternUnits="userSpaceOnUse">
          <rect width="24" height="6" fill="#C9A227" fillOpacity="0.18" />
          <path
            d="M0 3H6L9 1L12 3L15 1L18 3H24"
            stroke="#C9A227"
            strokeWidth="0.9"
            fill="none"
          />
          <rect x="11.2" y="2.2" width="1.6" height="1.6" fill="#D4AF37" />
        </pattern>
      </defs>
      <rect width="600" height="6" fill="url(#baliGoldLine)" />
    </svg>
  );
}

/**
 * Ultra-subtle geometric poleng-inspired hairline for the footer edge.
 */
export function BaliPolengHairline({ className = 'w-full h-1.5' }: PatternProps) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern id="baliPolengSubtle" x="0" y="0" width="12" height="6" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="3" height="3" fill="#0A5A2E" fillOpacity="0.14" />
          <rect x="3" y="0" width="3" height="3" fill="#C9A227" fillOpacity="0.22" />
          <rect x="6" y="0" width="3" height="3" fill="#0A5A2E" fillOpacity="0.06" />
          <rect x="9" y="0" width="3" height="3" fill="#C9A227" fillOpacity="0.14" />
          <rect x="0" y="3" width="3" height="3" fill="#C9A227" fillOpacity="0.18" />
          <rect x="3" y="3" width="3" height="3" fill="#0A5A2E" fillOpacity="0.1" />
          <rect x="6" y="3" width="3" height="3" fill="#C9A227" fillOpacity="0.22" />
          <rect x="9" y="3" width="3" height="3" fill="#0A5A2E" fillOpacity="0.14" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#baliPolengSubtle)" />
    </svg>
  );
}
