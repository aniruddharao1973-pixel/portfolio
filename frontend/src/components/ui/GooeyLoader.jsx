import { useId } from 'react';

const SIZE_CONFIG = {
  sm: { boxClass: 'w-[90px] h-[90px]', scale: 0.45 },
  md: { boxClass: 'w-[140px] h-[140px]', scale: 0.7 },
  lg: { boxClass: 'w-[200px] h-[200px]', scale: 1 },
};

export function GooeyLoader({
  size = 'md',
  label = '',
  showShadow = false,
  className = '',
}) {
  const rawId = useId();
  const filterId = `gooey-filter-${rawId.replace(/:/g, '')}`;
  const { boxClass, scale } = SIZE_CONFIG[size] || SIZE_CONFIG.md;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${className}`}
    >
      <div className="relative flex flex-col items-center justify-center">
        <div className={`relative flex items-center justify-center ${boxClass}`}>
          <div
            className="flex items-center justify-center shrink-0"
            style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
          >
            <div className="gooey-stage" style={{ filter: `url(#${filterId})` }}>
              <div className="gooey-dot gooey-dot-1" />
              <div className="gooey-dot gooey-dot-2" />
              <div className="gooey-dot gooey-dot-3" />
            </div>
          </div>
        </div>

        {showShadow && (
          <div
            aria-hidden="true"
            className="-mt-3 w-24 h-3 rounded-full bg-black/[0.08] blur-[6px] gooey-shadow pointer-events-none"
          />
        )}
      </div>

      {/* Inline SVG goo filter (never use display:none / hidden) */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        version="1.1"
        className="absolute w-0 h-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      {label ? (
        <p className="text-xs sm:text-sm font-medium text-muted tracking-tight text-center">
          {label}
        </p>
      ) : null}
      <span className="sr-only">{label || 'Loading...'}</span>
    </div>
  );
}
