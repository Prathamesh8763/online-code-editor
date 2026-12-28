interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Minimalist monochrome CK + </> logo mark for CodeKarle.
 * Inverts cleanly between light mode (black tile / white ink) and dark mode (white tile / black ink).
 */
export function BrandLogo({ size = 32, showWordmark = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        role="img"
        aria-label={showWordmark ? undefined : 'CodeKarle logo'}
        aria-hidden={showWordmark ? true : undefined}
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="15"
          className="fill-neutral-950 dark:fill-neutral-100"
        />
        <g
          className="stroke-white dark:stroke-neutral-950"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* C */}
          <path
            d="M 28.8 18.2 C 26.3 15.2 23.2 14 19.9 14 C 14.3 14 11.6 18.9 11.6 26 C 11.6 33.1 14.3 38 19.9 38 C 23.2 38 26.3 36.8 28.8 33.8"
            strokeWidth="5.2"
          />
          {/* K */}
          <path
            d="M 36.6 14.5 L 36.6 37.5 M 51.4 14.5 L 37.6 26 M 38.6 25.2 L 51.8 37.5"
            strokeWidth="5.2"
          />
          {/* Subtle </> */}
          <path
            d="M 24.5 47.6 L 20.6 50.6 L 24.5 53.6 M 34.4 46.6 L 29.6 54.6 M 39.5 47.6 L 43.4 50.6 L 39.5 53.6"
            strokeWidth="2.4"
            opacity="0.82"
          />
        </g>
      </svg>
      {showWordmark && (
        <span className="text-[15px] font-bold tracking-tight text-neutral-950 dark:text-neutral-50">
          CodeKarle
        </span>
      )}
    </span>
  );
}
