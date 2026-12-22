import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export const HOME_INTRO_SESSION_KEY = 'portfolio_home_intro_seen';

const PILLARS = [
  { label: 'Full-Stack Web', accent: '#0071E3' },
  { label: 'Native Android', accent: '#188038' },
  { label: '3D Web & CMS', accent: '#4F46E5' },
  { label: 'Industrial AI & CV', accent: '#7C3AED' },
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
  const [phase, setPhase] = useState('counting'); // 'counting' | 'splitting' | 'done'
  const [progress, setProgress] = useState(0);
  const [pillarIdx, setPillarIdx] = useState(0);

  useEffect(() => {
    if (!shouldShow) {
      onRevealStart?.();
      onComplete?.();
      return undefined;
    }

    document.body.style.overflow = 'hidden';

    const duration = 1650; // smooth 1.65s count 0 -> 100
    let startTime = 0;
    let rafId = 0;
    let splitTimer = 0;
    let doneTimer = 0;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const raw = Math.min((now - startTime) / duration, 1);
      // Ease-out cubic so counter feels crisp and responsive
      const eased = 1 - Math.pow(1 - raw, 2.4);
      const pct = Math.min(100, Math.round(eased * 100));

      setProgress(pct);
      const nextPillar = Math.min(
        PILLARS.length - 1,
        Math.floor(raw * PILLARS.length)
      );
      setPillarIdx(nextPillar);

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        splitTimer = window.setTimeout(() => {
          setPhase('splitting');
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
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = '';
    };
  }, [shouldShow]);

  const handleSkip = () => {
    markHomeIntroSeen();
    document.body.style.overflow = '';
    setPhase('splitting');
    onRevealStart?.();
    window.setTimeout(() => {
      setPhase('done');
      setShouldShow(false);
      onComplete?.();
    }, 520);
  };

  if (!shouldShow || phase === 'done') return null;

  const isSplitting = phase === 'splitting';
  const activePillar = PILLARS[pillarIdx];

  return (
    <div
      className="fixed inset-0 z-[120] pointer-events-auto overflow-hidden select-none"
      aria-label="Portfolio introduction"
    >
      {/* TOP CURTAIN */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '-100%' : '0%' }}
        transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#F6F9FE] via-[#EFF4FC] to-[#EBF1FA] border-b border-black/[0.06] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[340px] rounded-full opacity-75"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,113,227,0.16) 0%, rgba(79,70,229,0.08) 50%, rgba(246,249,254,0) 75%)',
          }}
        />
      </motion.div>

      {/* BOTTOM CURTAIN */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '100%' : '0%' }}
        transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#F6F9FE] via-[#EFF4FC] to-[#EBF1FA] border-t border-black/[0.06] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[620px] h-[340px] rounded-full opacity-70"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(24,128,56,0.12) 0%, rgba(124,58,237,0.07) 50%, rgba(246,249,254,0) 75%)',
          }}
        />
      </motion.div>

      {/* Center Expanding Accent Seam Line */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0.85 }}
        animate={{
          scaleX: progress / 100,
          opacity: isSplitting ? 0 : 0.9,
        }}
        transition={{ duration: 0.12, ease: 'linear' }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] origin-center bg-gradient-to-r from-transparent via-cobalt to-transparent z-20"
      />

      {/* CENTER KINETIC STAGE */}
      <motion.div
        animate={{
          opacity: isSplitting ? 0 : 1,
          scale: isSplitting ? 0.96 : 1,
        }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-30 w-full h-full flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="space-y-6 max-w-md w-full">
          {/* Geometric Stacked Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="w-14 h-14 mx-auto rounded-[18px] bg-ink text-white flex items-center justify-center shadow-[0_16px_36px_-10px_rgba(15,23,42,0.35)]"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-7 h-7"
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
          </motion.div>

          {/* Cycling Masked Kinetic Pillar Typography */}
          <div className="space-y-2">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-muted">
              Engineering Portfolio
            </p>
            <div className="h-11 sm:h-12 overflow-hidden flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activePillar.label}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.03em]"
                  style={{ color: activePillar.accent }}
                >
                  {activePillar.label}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Live Progress Counter & Slim Bar */}
          <div className="space-y-2.5 max-w-[240px] mx-auto pt-1">
            <div className="flex items-center justify-between font-mono text-xs text-muted tabular-nums">
              <span>INITIALIZING</span>
              <span className="font-semibold text-ink">
                {String(progress).padStart(2, '0')}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cobalt via-indigo-500 to-emerald transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Subtle Skip Button */}
        <button
          type="button"
          onClick={handleSkip}
          className="absolute bottom-7 right-7 px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-white border border-black/[0.07] text-[11px] font-medium text-muted hover:text-ink shadow-sm transition-colors"
        >
          Skip Intro
        </button>
      </motion.div>
    </div>
  );
}
