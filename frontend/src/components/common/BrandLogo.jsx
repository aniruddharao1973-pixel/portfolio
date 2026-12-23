import { useId } from 'react';

const SIZE_MAP = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-10 h-10',
};

export function BrandLogo({ size = 'md', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 rounded-[11px] shadow-[0_6px_16px_-6px_rgba(0,113,227,0.45)] transition-transform duration-200 group-hover:scale-[1.04] ${sizeClass} ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#111827" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient id={`accent-${uid}`} x1="14" y1="14" x2="52" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#0071E3" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id={`border-${uid}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill={`url(#bg-${uid})`}
          stroke={`url(#border-${uid})`}
          strokeWidth="2"
        />

        {/* Geometric A */}
        <path
          d="M13.5 46L24.5 18L31.5 36"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 36.5H28.5"
          stroke={`url(#accent-${uid})`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />

        {/* Geometric R */}
        <path
          d="M35.5 46V18H44C48.4 18 51.5 20.8 51.5 25C51.5 29.2 48.4 32 44 32H35.5"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M42.5 32L51.5 46"
          stroke={`url(#accent-${uid})`}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Precision Data-Node Apex */}
        <circle cx="24.5" cy="18" r="2.2" fill="#38BDF8" />
      </svg>
    </span>
  );
}
