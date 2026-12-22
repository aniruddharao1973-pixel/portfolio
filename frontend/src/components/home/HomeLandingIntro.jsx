import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export const HOME_INTRO_SESSION_KEY = 'portfolio_home_intro_seen';

const PILLARS = [
  { label: 'Full-Stack Web', tag: 'React · Node.js · PostgreSQL', accent: '#0071E3' },
  { label: 'Native Android', tag: 'Kotlin · Jetpack Compose', accent: '#188038' },
  { label: '3D Web & CMS', tag: 'Three.js · Azure VM', accent: '#4F46E5' },
  { label: 'Industrial AI', tag: 'YOLO · OpenCV · FastAPI', accent: '#7C3AED' },
];

export function hasSeenHomeIntro() {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(HOME_INTRO_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markHomeIntroSeen() {
  try {
    window.sessionStorage.setItem(HOME_INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore storage restrictions
  }
}

export function HomeLandingIntro({ onRevealStart, onComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const [shouldShow, setShouldShow] = useState(
    () => !prefersReducedMotion && !hasSeenHomeIntro()
  );
  const [phase, setPhase] = useState('counting'); // 'counting' | 'exiting' | 'done'
  const [progress, setProgress] = useState(0);
  const [pillarIdx, setPillarIdx] = useState(0);

  useEffect(() => {
    if (!shouldShow) {
      onRevealStart?.();
      onComplete?.();
      return undefined;
    }

    document.body.style.overflow = 'hidden';

    const duration = 1700;
    let startTime = 0;
    let rafId = 0;
    let exitTimer = 0;
    let doneTimer = 0;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const raw = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 2.3);
      const pct = Math.min(100, Math.round(eased * 100));

      setProgress(pct);
      setPillarIdx(Math.min(PILLARS.length - 1, Math.floor(raw * PILLARS.length)));

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setPhase('exiting');
          onRevealStart?.();
          document.body.style.overflow = '';

          doneTimer = window.setTimeout(() => {
            markHomeIntroSeen();
            setPhase('done');
            setShouldShow(false);
            onComplete?.();
          }, 760);
        }, 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = '';
    };
  }, [shouldShow]);

  const handleSkip = () => {
    markHomeIntroSeen();
    document.body.style.overflow = '';
    setPhase('exiting');
    onRevealStart?.();
    window.setTimeout(() => {
      setPhase('done');
      setShouldShow(false);
      onComplete?.();
    }, 520);
  };

  if (!shouldShow || phase === 'done') return null;

  const isExiting = phase === 'exiting';
  const activePillar = PILLARS[pillarIdx];

  return (
    <motion.div
      initial={{ y: '0%' }}
      animate={{ y: isExiting ? '-100%' : '0%' }}
      transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[120] bg-[#F7F9FC] text-ink select-none overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14"
      aria-label="Portfolio introduction"
    >
      {/* Subtle full-bleed architectural dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Soft ambient color aura that shifts subtly with active pillar */}
      <motion.div
        aria-hidden="true"
        animate={{
          background: `radial-gradient(55% 45% at 50% 48%, ${activePillar.accent}1C 0%, rgba(247,249,252,0) 75%)`,
        }}
        transition={{ duration: 0.45 }}
        className="pointer-events-none absolute inset-0"
      />

      {/* TOP BAR: Brand Identity (Left) + Skip (Right) */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-ink text-white flex items-center justify-center shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 12 12 17 22 12" />
              <polyline points="2 17 12 22 22 17" />
            </svg>
          </span>
          <div className="leading-tight">
            <p className="font-display font-semibold text-sm sm:text-base text-ink tracking-tight">
              Aniruddha Rao
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Engineering Portfolio
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="px-4 py-1.5 rounded-full bg-white/85 hover:bg-white border border-black/[0.08] text-xs font-medium text-muted hover:text-ink shadow-xs transition-colors"
        >
          Skip
        </button>
      </div>

      {/* CENTERPIECE: Bold Editorial Kinetic Display Typography */}
      <div className="relative z-10 max-w-5xl space-y-3 sm:space-y-4">
        <div className="h-14 sm:h-20 lg:h-28 overflow-hidden flex items-center">
          <AnimatePresence mode="wait">
            <motion.h1
              key={activePillar.label}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl sm:text-6xl lg:text-[84px] font-semibold text-ink tracking-[-0.04em] leading-none flex items-center gap-3 sm:gap-4"
            >
              <span>{activePillar.label}</span>
              <span
                className="w-3 h-3 sm:w-4 sm:h-4 rounded-full shrink-0"
                style={{ backgroundColor: activePillar.accent }}
              />
            </motion.h1>
          </AnimatePresence>
        </div>

        <div className="h-6 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={activePillar.tag}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono text-xs sm:text-sm uppercase tracking-[0.18em] text-muted"
            >
              {activePillar.tag}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* BOTTOM BAR: Active Pillar Pills (Left) + Large Editorial Counter (Right) */}
      <div className="relative z-10 flex items-end justify-between gap-6">
        <div className="hidden sm:flex flex-wrap items-center gap-2">
          {PILLARS.map((p, idx) => {
            const active = idx === pillarIdx;
            const passed = idx < pillarIdx;
            return (
              <span
                key={p.label}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${
                  active
                    ? 'bg-ink text-white border-ink shadow-sm'
                    : passed
                    ? 'bg-white/90 text-ink/75 border-black/[0.08]'
                    : 'bg-white/40 text-muted/60 border-black/[0.05]'
                }`}
              >
                {p.label}
              </span>
            );
          })}
        </div>

        {/* Mobile compact progress dots */}
        <div className="flex sm:hidden items-center gap-1.5 pb-2">
          {PILLARS.map((p, idx) => (
            <span
              key={p.label}
              className="h-1.5 rounded-full transition-all duration-200"
              style={{
                width: idx === pillarIdx ? 24 : 8,
                backgroundColor: idx <= pillarIdx ? activePillar.accent : 'rgba(15,23,42,0.14)',
              }}
            />
          ))}
        </div>

        <div className="text-right leading-none">
          <span className="font-display text-5xl sm:text-7xl font-light tracking-[-0.04em] text-ink tabular-nums">
            {String(progress).padStart(2, '0')}
          </span>
          <span className="font-mono text-sm sm:text-base text-muted ml-1">%</span>
        </div>
      </div>
    </motion.div>
  );
}
