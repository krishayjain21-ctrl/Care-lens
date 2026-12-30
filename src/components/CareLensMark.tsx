import { useId } from "react";

interface CareLensMarkProps {
  className?: string;
}

/**
 * Refined geometric Care Lens emblem combining an optical aperture lens,
 * a subtle medical care cross, and Dubai navy / turquoise / gold accents.
 */
export function CareLensMark({ className = "w-8 h-8" }: CareLensMarkProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `cl-bg-${uid}`;
  const tealId = `cl-teal-${uid}`;
  const goldId = `cl-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#123154" />
          <stop offset="100%" stopColor="#071322" />
        </linearGradient>
        <linearGradient id={tealId} x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35D0D5" />
          <stop offset="55%" stopColor="#14A6AB" />
          <stop offset="100%" stopColor="#0B6E73" />
        </linearGradient>
        <linearGradient id={goldId} x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6CC8E" />
          <stop offset="100%" stopColor="#B88E40" />
        </linearGradient>
      </defs>

      {/* Squircle emblem base with whisper-thin gold edge */}
      <rect width="48" height="48" rx="13" fill={`url(#${bgId})`} />
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="12"
        stroke={`url(#${goldId})`}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* Outer precision lens arcs */}
      <path
        d="M12.2 21.5C13.4 15.2 18.8 10.6 25.2 10.6C29.8 10.6 33.9 13 36.2 16.7"
        stroke={`url(#${tealId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M35.8 26.5C34.6 32.8 29.2 37.4 22.8 37.4C18.2 37.4 14.1 35 11.8 31.3"
        stroke={`url(#${tealId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Subtle gold alignment ticks evoking optical clarity */}
      <path
        d="M24 6.5V9.2M24 38.8V41.5"
        stroke={`url(#${goldId})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Inner clean luminous ring */}
      <circle
        cx="24"
        cy="24"
        r="9.8"
        fill="#0B1D33"
        stroke="#FFFFFF"
        strokeOpacity="0.14"
        strokeWidth="1"
      />

      {/* Balanced medical care cross */}
      <path
        d="M24 18.2V29.8M18.2 24H29.8"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
      />

      {/* Subtle gold focal glint at top-right of lens */}
      <circle cx="31.5" cy="16.5" r="2" fill={`url(#${goldId})`} />
    </svg>
  );
}
