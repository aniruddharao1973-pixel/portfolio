export function DotGridBackground({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 ${className}`}
      style={{
        backgroundImage: 'radial-gradient(rgba(29, 29, 31, 0.12) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
        maskImage: 'radial-gradient(ellipse 75% 70% at 50% 35%, black 35%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 50% 35%, black 35%, transparent 100%)',
      }}
    />
  );
}
