/**
 * 21st.dev-inspired 3D Isometric Interlocking Cube Loader.
 * Four true CSS 3D isometric boxes glide in a continuous geometric choreography
 * with shaded cobalt/sky/indigo faces and a soft ambient floor shadow.
 */
export function IsometricCubeLoader({ size = 'md', label = '' }) {
  const scaleClass =
    size === 'sm' ? 'scale-[0.65]' : size === 'lg' ? 'scale-[1.08]' : 'scale-[0.88]';

  return (
    <div
      className="flex flex-col items-center justify-center gap-6 select-none"
      role="status"
      aria-live="polite"
    >
      <div className={`relative flex items-center justify-center ${scaleClass}`}>
        {/* Soft ambient floor shadow beneath the 3D cubes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 w-24 h-5 rounded-full bg-cobalt/20 blur-xl"
        />

        <div className="iso-boxes" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className={`iso-box iso-box-${n}`}>
              <div className="iso-face iso-face-top" />
              <div className="iso-face iso-face-right" />
              <div className="iso-face iso-face-left" />
              <div className="iso-face iso-face-shadow" />
            </div>
          ))}
        </div>
      </div>

      {label ? (
        <span className="font-mono text-xs tracking-wider text-muted">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}
