import { useId, type CSSProperties } from 'react';

/**
 * TrackMarg brand logo (map pin + orange route arrow), ported from the
 * Trackmarg-Interface design so every screen uses the same mark.
 *
 * `tone="light"` (default) is the white pin for dark backgrounds;
 * `tone="dark"` swaps the pin to navy so it stays visible on light backgrounds.
 */
const BRAND_ORANGE = '#ff7a1e';

type Tone = 'light' | 'dark';

type MarkProps = {
  size?: number;
  tone?: Tone;
  className?: string;
  style?: CSSProperties;
};

const PIN_STOPS: Record<Tone, [string, string]> = {
  light: ['#ffffff', '#c4cbdc'],
  dark: ['#1a2338', '#3a4666'],
};

export function TrackMargMark({ size = 28, tone = 'light', className, style }: MarkProps) {
  // Unique ids so several marks on one page don't share (and break) each other's gradient/mask.
  const uid = useId().replace(/:/g, '');
  const fillId = `tm-pin-fill-${uid}`;
  const maskId = `tm-pin-hole-${uid}`;
  const [from, to] = PIN_STOPS[tone];

  return (
    <svg
      width={(size * 120) / 140}
      height={size}
      viewBox="0 0 120 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={fillId} x1="20" y1="10" x2="100" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
        <mask id={maskId}>
          <rect width="120" height="140" fill="#ffffff" />
          <circle cx="60" cy="52" r="19" fill="#000000" />
        </mask>
      </defs>
      <path
        d="M60 6 C86 6 106 26 106 51 C106 84 60 134 60 134 C60 134 14 84 14 51 C14 26 34 6 60 6 Z"
        fill={`url(#${fillId})`}
        mask={`url(#${maskId})`}
      />
      <path
        d="M30,102 C12,90 8,66 20,53 C27,45 36,42 44,44"
        stroke={BRAND_ORANGE}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="0.5 11"
        fill="none"
      />
      <path
        d="M0,-3.5 L25,-3.5 L25,-9 L46,0 L25,9 L25,3.5 L0,3.5 Z"
        fill={BRAND_ORANGE}
        transform="translate(70,44) rotate(-50)"
      />
    </svg>
  );
}

type LogoProps = MarkProps & {
  /** font size of the "TrackMarg" wordmark in px */
  textSize?: number;
};

/** Pin + "Track" / "Marg" wordmark, matching the Trackmarg-Interface header logo. */
export default function TrackMargLogo({ size = 28, tone = 'light', textSize = 18, className, style }: LogoProps) {
  return (
    <span
      className={className}
      style={{ display: 'inline-flex', alignItems: 'center', gap: Math.round(size * 0.32), ...style }}
    >
      <TrackMargMark size={size} tone={tone} />
      <span
        style={{
          fontFamily: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          fontWeight: 800,
          fontSize: textSize,
          letterSpacing: '-0.025em',
          lineHeight: 1,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color: tone === 'light' ? '#ffffff' : '#0f172a' }}>Track</span>
        <span style={{ color: BRAND_ORANGE }}>Marg</span>
      </span>
    </span>
  );
}
