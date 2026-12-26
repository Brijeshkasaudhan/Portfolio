interface BrandLogoProps {
  size?: number
  className?: string
  showVertexPulse?: boolean
}

/**
 * Bespoke chamfered architectural "BK" monogram mark.
 * Uses currentColor + CSS --accent-primary so it adapts natively to Paper (light) & Ink (dark).
 */
export function BrandLogo({
  size = 34,
  className = '',
  showVertexPulse = false,
}: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Chamfered blueprint frame (top-left & bottom-right architectural cuts) */}
      <path
        d="M8 2H38V32L32 38H2V8L8 2Z"
        fill="var(--bg-surface)"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.25"
        className="transition-[stroke-opacity,stroke] duration-300 group-hover/brand:stroke-[var(--accent-primary)] group-hover/brand:stroke-opacity-100"
      />

      {/* Precision inner hairline corner ticks */}
      <path d="M5 10V7.5L7.5 5H10" stroke="var(--accent-primary)" strokeOpacity="0.5" strokeWidth="1" />
      <path d="M35 30V32.5L32.5 35H30" stroke="var(--accent-primary)" strokeOpacity="0.5" strokeWidth="1" />

      {/* Optical centering group for geometric B & K monogram */}
      <g transform="translate(0, 1)">
        {/* Geometric B monogram */}
        <path
          d="M10 11.5H15.2C17.4 11.5 18.8 12.9 18.8 15C18.8 17 17.4 18.4 15.2 18.4H10V11.5Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="miter"
        />
        <path
          d="M10 18.4H15.8C18.2 18.4 19.6 20 19.6 22.3C19.6 24.7 18.2 26.5 15.8 26.5H10V18.4Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="miter"
        />
        {/* Descender anchor aligning B & K */}
        <path d="M10 10.5V27.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />

        {/* Geometric K monogram */}
        <path d="M23.5 10.5V27.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
        <path
          d="M31.2 11.2L23.7 19.4"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="square"
        />
        <path
          d="M26.2 16.9L31.4 26.8"
          stroke="var(--accent-primary)"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
      </g>

      {/* Signature sapphire precision vertex node */}
      {showVertexPulse ? (
        <circle
          cx="33.5"
          cy="6.5"
          r="2.2"
          fill="var(--accent-primary)"
          className="status-ping origin-[33.5px_6.5px]"
        />
      ) : null}
      <circle cx="33.5" cy="6.5" r="2.2" fill="var(--accent-primary)" />
    </svg>
  )
}
