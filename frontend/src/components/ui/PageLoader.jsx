import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSite } from '../../context/SiteContext.jsx';
import { GooeyLoader } from './GooeyLoader.jsx';
import { hasSeenHomeIntro } from '../home/HomeLandingIntro.jsx';

const DISPLAY_DURATION_MS = 2000;

function resolveRouteLabel(pathname, navItems = []) {
  const navMatch = navItems.find((item) => item?.path === pathname && item?.label);
  if (navMatch) return navMatch.label;

  if (pathname === '/') return 'Portfolio';
  if (pathname === '/admin/login') return 'Admin Login';
  if (pathname.startsWith('/admin')) return 'Admin Dashboard';
  if (pathname.startsWith('/projects/')) return 'Project Case Study';
  if (pathname.startsWith('/blog/')) return 'Technical Article';

  const segment = pathname.split('/').filter(Boolean)[0];
  if (!segment) return 'Portfolio';
  if (segment.toLowerCase() === 'github') return 'GitHub';

  return segment
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function PageLoader() {
  const { loading, navigation } = useSite();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [transitioning, setTransitioning] = useState(!prefersReducedMotion);

  const isInitialHomeLanding = location.pathname === '/' && !hasSeenHomeIntro();

  useEffect(() => {
    if (prefersReducedMotion || isInitialHomeLanding) {
      setTransitioning(false);
      return undefined;
    }

    window.scrollTo(0, 0);
    setTransitioning(true);

    const timer = setTimeout(() => {
      setTransitioning(false);
    }, DISPLAY_DURATION_MS);

    return () => clearTimeout(timer);
  }, [location.pathname, prefersReducedMotion, isInitialHomeLanding]);

  const destinationLabel = useMemo(
    () => resolveRouteLabel(location.pathname, navigation?.all || []),
    [location.pathname, navigation?.all]
  );

  const isVisible = !isInitialHomeLanding && (loading || transitioning);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="portfolio-page-loader"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.025, filter: 'blur(8px)' }
          }
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6 overflow-hidden"
        >
          {/* Weightless ambient tri-color glow behind dots */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.14]"
          >
            <div className="relative w-72 h-72">
              <div className="absolute -top-6 -left-6 w-44 h-44 rounded-full bg-[#0071E3] blur-3xl" />
              <div className="absolute -top-4 -right-6 w-40 h-40 rounded-full bg-[#FBC02D] blur-3xl" />
              <div className="absolute -bottom-8 left-1/4 w-44 h-44 rounded-full bg-[#EA4335] blur-3xl" />
            </div>
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center gap-6">
            <GooeyLoader size="lg" showShadow />

            <motion.p
              key={`title-${location.pathname}`}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 12, letterSpacing: '0.16em', filter: 'blur(6px)' }
              }
              animate={{ opacity: 1, y: 0, letterSpacing: '-0.025em', filter: 'blur(0px)' }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-2xl sm:text-3xl font-semibold leading-snug pb-1 loader-shimmer-text select-none text-center"
            >
              {destinationLabel}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
