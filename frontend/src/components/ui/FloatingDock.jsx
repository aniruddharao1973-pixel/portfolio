import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Home,
  User,
  Cpu,
  FolderGit2,
  Github,
  BookOpen,
  Mail,
} from 'lucide-react';

const DOCK_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/about', label: 'About', icon: User },
  { to: '/skills', label: 'Skills', icon: Cpu },
  { to: '/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/github', label: 'GitHub', icon: Github },
  { to: '/blog', label: 'Insights', icon: BookOpen },
  { to: '/contact', label: 'Contact', icon: Mail },
];

function DesktopDockIcon({ item, mouseX, isActive, reducedMotion }) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeTransform = useTransform(distance, [-120, 0, 120], [40, 56, 40]);
  const iconTransform = useTransform(distance, [-120, 0, 120], [18, 24, 18]);

  const size = useSpring(sizeTransform, { mass: 0.12, stiffness: 200, damping: 16 });
  const iconSize = useSpring(iconTransform, { mass: 0.12, stiffness: 200, damping: 16 });

  const Icon = item.icon;

  return (
    <Link to={item.to} aria-label={item.label} className="relative flex flex-col items-center">
      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.92 }}
            transition={{ duration: 0.15 }}
            className="absolute -top-9 px-2.5 py-1 rounded-full bg-ink text-white text-[11px] font-medium whitespace-nowrap shadow-md pointer-events-none"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.div
        ref={ref}
        style={reducedMotion ? { width: 40, height: 40 } : { width: size, height: size }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`rounded-full flex items-center justify-center transition-colors border ${
          isActive
            ? 'bg-cobalt text-white border-cobalt shadow-sm'
            : 'bg-structural text-ink border-black/[0.05] hover:bg-[#EAEAEF]'
        }`}
      >
        <motion.span
          style={reducedMotion ? { width: 18, height: 18 } : { width: iconSize, height: iconSize }}
          className="flex items-center justify-center"
        >
          <Icon className="w-full h-full" />
        </motion.span>
      </motion.div>

      <span
        className={`w-1 h-1 rounded-full mt-1 transition-opacity ${
          isActive ? 'bg-cobalt opacity-100' : 'opacity-0'
        }`}
      />
    </Link>
  );
}

export function FloatingDock() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(Infinity);
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const shouldShow = latest > 260;
    setVisible((prev) => (prev === shouldShow ? prev : shouldShow));
  });

  return (
    <div className="fixed bottom-3 sm:bottom-5 inset-x-0 z-40 flex justify-center px-3 pointer-events-none">
      <AnimatePresence>
        {visible && (
          <motion.nav
            aria-label="Quick navigation dock"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto max-w-full"
          >
            {/* Mobile Centered Touch-Friendly Compact Dock */}
            <div className="flex md:hidden items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-1.5 rounded-full bg-white/92 backdrop-blur-2xl border border-black/[0.08] shadow-[0_10px_32px_rgba(0,0,0,0.12)]">
              {DOCK_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-label={item.label}
                    title={item.label}
                    className="flex flex-col items-center shrink-0"
                  >
                    <span
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors border ${
                        isActive
                          ? 'bg-cobalt text-white border-cobalt shadow-sm'
                          : 'bg-structural text-ink border-black/[0.05] active:bg-[#EAEAEF]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </span>
                    <span
                      className={`w-1 h-1 rounded-full mt-0.5 transition-opacity ${
                        isActive ? 'bg-cobalt opacity-100' : 'opacity-0'
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Tablet & Desktop Magnetic Magnification Dock */}
            <motion.div
              onMouseMove={(e) => mouseX.set(e.pageX)}
              onMouseLeave={() => mouseX.set(Infinity)}
              className="hidden md:flex items-end gap-2.5 px-3.5 pt-2.5 pb-1.5 rounded-full bg-white/85 backdrop-blur-2xl border border-black/[0.08] shadow-[0_12px_40px_rgba(0,0,0,0.1)]"
            >
              {DOCK_ITEMS.map((item) => {
                const isActive =
                  item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
                return (
                  <DesktopDockIcon
                    key={item.to}
                    item={item}
                    mouseX={mouseX}
                    isActive={isActive}
                    reducedMotion={Boolean(prefersReducedMotion)}
                  />
                );
              })}
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
