import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSite } from '../../context/SiteContext.jsx';
import { IsometricCubeLoader } from './IsometricCubeLoader.jsx';

const INITIAL_DISPLAY_MS = 1350;
const ROUTE_DISPLAY_MS = 700;

function resolveRouteLabel(pathname, navItems = []) {
  const navMatch = navItems.find((item) => item?.path === pathname && item?.label);
  if (navMatch) return navMatch.label;

  if (pathname === '/') return 'Aniruddha Rao';
  if (pathname === '/admin/login') return 'Admin Studio';
  if (pathname.startsWith('/admin')) return 'Admin Dashboard';
  if (pathname.startsWith('/projects/')) return 'Project Case Study';
  if (pathname.startsWith('/blog/')) return 'Technical Article';

  const segment = pathname.split('/').filter(Boolean)[0];
  if (!segment) return 'Aniruddha Rao';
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
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [transitioning, setTransitioning] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setTransitioning(false);
      return undefined;
    }

    window.scrollTo(0, 0);
    setTransitioning(true);

    const delay = isFirstLoad ? INITIAL_DISPLAY_MS : ROUTE_DISPLAY_MS;
    const timer = setTimeout(() => {
      setTransitioning(false);
      if (isFirstLoad) setIsFirstLoad(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [location.pathname, prefersReducedMotion]);

  const destinationLabel = useMemo(
    () => resolveRouteLabel(location.pathname, navigation?.all || []),
    [location.pathname, navigation?.all]
  );

  const isVisible = loading || transitioning;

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
              : { opacity: 0, scale: 1.03, filter: 'blur(6px)' }
          }
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-[#F7F9FD]/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6 overflow-hidden"
        >
          {/* Soft atmospheric cobalt-indigo radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div
              className="w-[460px] h-[460px] rounded-full opacity-55"
              style={{
                background:
                  'radial-gradient(circle, rgba(0,113,227,0.16) 0%, rgba(79,70,229,0.08) 45%, rgba(247,249,253,0) 72%)',
              }}
            />
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center gap-10">
            <IsometricCubeLoader size="lg" />

            <motion.div
              key={`title-${location.pathname}`}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 10, filter: 'blur(4px)' }
              }
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="text-center space-y-1"
            >
              <p className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.025em] loader-shimmer-text select-none">
                {destinationLabel}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                {location.pathname === '/' ? 'Full-Stack · Android · Applied AI' : 'Loading view'}
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
