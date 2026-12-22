import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ChevronDown,
  Cpu,
  Layers,
  Network,
  Pencil,
} from 'lucide-react';
import {
  ARCHITECTURE_LAYERS,
  EngineeringConsoleView,
} from './EngineeringConsoleViews.jsx';
import { InteractiveSystemMap } from './InteractiveSystemMap.jsx';
import { LiveStackExplorer } from './LiveStackExplorer.jsx';
import { EditableBlock } from '../cms/EditableBlock.jsx';
import { EditableImage } from '../cms/EditableImage.jsx';
import { MediaPickerModal } from '../cms/MediaPickerModal.jsx';
import { useSite } from '../../context/SiteContext.jsx';

const CHAPTER_SCROLL_TARGETS = [0.2, 0.43, 0.65, 0.84];

const SHOWCASE_MODES = [
  { id: 'console', label: 'Architecture Console', shortLabel: 'Console', icon: Layers },
  { id: 'map', label: 'System Map', shortLabel: 'System Map', icon: Network },
  { id: 'stack', label: 'Live Stack Explorer', shortLabel: 'Live Stack', icon: Cpu },
];

function resolveLayerIndex(p) {
  if (p < 0.31) return 0;
  if (p < 0.54) return 1;
  if (p < 0.76) return 2;
  return 3;
}

/**
 * Aceternity UI-inspired Animated Tabs with 3D Depth-Layered Card Stack
 * exclusively for Mobile & Tablet (< 1024px):
 * - Balanced 2x2 (mobile) / 4-col (tablet) tab grid so NO tab text ever clips
 * - Shared layoutId spring pill transition between tabs
 * - Signature Aceternity layered depth cards peeking behind the active card
 * - Tactile lift-and-swap animation on tab switch (no horizontal swiping needed)
 */
function MobileTabletArchitectureDeck({ reducedMotion }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const activeLayer = ARCHITECTURE_LAYERS[activeIdx];
  const nextLayer = ARCHITECTURE_LAYERS[(activeIdx + 1) % ARCHITECTURE_LAYERS.length];
  const thirdLayer = ARCHITECTURE_LAYERS[(activeIdx + 2) % ARCHITECTURE_LAYERS.length];

  const handleSelectTab = (idx) => {
    if (idx === activeIdx) return;
    setActiveIdx(idx);
    setExpanded(false);
  };

  return (
    <div className="space-y-7">
      {/* Aceternity Animated Tabs — Balanced 2x2 on mobile, 4-col on tablet (zero cut-off text) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-[20px] bg-white/80 backdrop-blur-md border border-black/[0.06] shadow-sm">
        {ARCHITECTURE_LAYERS.map((layer, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => handleSelectTab(idx)}
              className={`relative px-3 py-2.5 rounded-[14px] text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                isSelected ? 'text-white font-semibold' : 'text-muted hover:text-ink'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="aceternityArchTabPill"
                  transition={{ type: 'spring', bounce: 0.24, duration: 0.5 }}
                  className="absolute inset-0 rounded-[14px] bg-ink shadow-md"
                />
              )}
              <span
                className="relative z-10 w-1.5 h-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor: isSelected ? '#60A5FA' : layer.accent,
                }}
              />
              <span className="relative z-10 truncate">
                0{idx + 1} · {layer.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Aceternity 3D Depth-Stacked Active Card Stage */}
      <div className="relative pt-6">
        {/* Back Ghost Depth Layer (Tier +2) */}
        <motion.div
          key={`ghost-2-${thirdLayer.id}`}
          aria-hidden="true"
          animate={
            reducedMotion
              ? undefined
              : { scale: 0.9, y: -22, opacity: 0.45 }
          }
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 top-6 h-24 rounded-[24px] border border-black/[0.07] origin-top"
          style={{
            background: `linear-gradient(135deg, ${thirdLayer.accent}18 0%, #FFFFFF 80%)`,
          }}
        />

        {/* Mid Ghost Depth Layer (Tier +1) */}
        <motion.div
          key={`ghost-1-${nextLayer.id}`}
          aria-hidden="true"
          animate={
            reducedMotion
              ? undefined
              : { scale: 0.95, y: -11, opacity: 0.78 }
          }
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 top-6 h-28 rounded-[24px] border border-black/[0.07] shadow-sm origin-top"
          style={{
            background: `linear-gradient(135deg, ${nextLayer.accent}20 0%, #FFFFFF 80%)`,
          }}
        />

        {/* Active Foreground Card with Aceternity Lift-and-Swap Transition */}
        <AnimatePresence mode="wait">
          <motion.article
            key={activeLayer.id}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 22, scale: 0.96 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -16, scale: 0.95 }
            }
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="relative z-10 rounded-[24px] bg-white border border-black/[0.08] shadow-[0_22px_54px_-18px_rgba(15,23,42,0.18)] overflow-hidden"
          >
            {/* Tinted Tier Header Banner */}
            <div
              className="px-5 py-4 border-b border-black/[0.06] flex items-center justify-between gap-2"
              style={{
                background: `linear-gradient(135deg, ${activeLayer.accent}18 0%, rgba(255,255,255,0.95) 72%)`,
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border shrink-0 ${activeLayer.badgeClass}`}
                >
                  {activeLayer.indexLabel}
                </span>
                <span className="font-mono text-[11px] text-muted truncate">
                  {activeLayer.subtitle}
                </span>
              </div>
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: activeLayer.accent }}
              />
            </div>

            {/* Card Body */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-[-0.03em] leading-tight">
                  {activeLayer.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {activeLayer.description}
                </p>
              </div>

              {/* Verified Tech Pills */}
              <div className="flex flex-wrap gap-1.5">
                {activeLayer.tech.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full bg-[#F4F7FB] border border-slate-200/80 text-xs font-medium text-ink"
                  >
                    {t}
                  </span>
                ))}
              </div>

              {/* Expandable Interactive Blueprint */}
              <div className="pt-3 border-t border-black/[0.06]">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-cobalt py-1"
                >
                  <span>
                    {expanded
                      ? 'Hide Interactive Blueprint'
                      : 'Inspect Interactive Blueprint'}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div
                        className="mt-3 rounded-[16px] border border-black/[0.06] bg-white overflow-hidden"
                        style={{
                          backgroundImage:
                            'radial-gradient(rgba(29, 29, 31, 0.08) 1px, transparent 1px)',
                          backgroundSize: '18px 18px',
                        }}
                      >
                        <EngineeringConsoleView layerIndex={activeIdx} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ScrollArchitectureShowcase({
  heroImage,
  onSelectHeroImage,
  onClearHeroImage,
  captionBlock,
  onCaptionUpdated,
}) {
  const { isEditMode } = useSite();
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);

  const [mode, setMode] = useState('console');
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
    layoutEffect: false,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const rotateX = useTransform(smoothProgress, [0, 0.16, 0.86, 1], [16, 0, 0, -6]);
  const scale = useTransform(smoothProgress, [0, 0.16, 0.86, 1], [0.91, 1, 1, 0.94]);
  const translateY = useTransform(smoothProgress, [0, 0.16, 0.86, 1], [28, 0, 0, -16]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (prefersReducedMotion || !isDesktop || mode !== 'console') return;
    const nextIdx = resolveLayerIndex(latest);
    setActiveLayerIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const jumpToLayer = (idx) => {
    setActiveLayerIdx(idx);
    if (prefersReducedMotion || !isDesktop || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: docTop + scrollable * CHAPTER_SCROLL_TARGETS[idx],
      behavior: 'smooth',
    });
  };

  if (heroImage?.url) {
    return (
      <section ref={containerRef} className="relative container-editorial pb-20 space-y-3">
        <div className="h-[380px] sm:h-[520px]">
          <EditableImage
            asset={heroImage}
            category="GENERATED"
            label="Hero Visual"
            className="w-full h-full"
            imgClassName="w-full h-full object-cover rounded-[32px] border border-black/[0.06] shadow-bento"
            onSelectAsset={onSelectHeroImage}
            onClearAsset={onClearHeroImage}
          />
        </div>
        {captionBlock && (
          <div className="text-center">
            <EditableBlock
              block={captionBlock.block}
              value={captionBlock.value}
              as="p"
              className="text-xs text-subtle font-medium"
              onUpdated={onCaptionUpdated}
            />
          </div>
        )}
      </section>
    );
  }

  const activeLayer = ARCHITECTURE_LAYERS[activeLayerIdx];
  const windowBreadcrumb =
    mode === 'console'
      ? `architecture / ${activeLayer.filePath}`
      : mode === 'map'
      ? 'architecture / end-to-end-system-map'
      : 'database / live-stack-explorer';

  const ModeToggleBar = (
    <div className="mb-5 flex justify-center w-full">
      <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1.5 rounded-2xl sm:rounded-full bg-[#F5F5F7] border border-black/[0.06] shadow-sm w-full sm:w-auto max-w-md sm:max-w-none">
        {SHOWCASE_MODES.map((m) => {
          const Icon = m.icon;
          const isActive = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`relative inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-medium transition-colors ${
                isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="showcaseModePill"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 bg-white rounded-xl sm:rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-black/[0.04]"
                />
              )}
              <Icon className={`w-3.5 h-3.5 relative z-10 shrink-0 ${isActive ? 'text-cobalt' : ''}`} />
              <span className="relative z-10 sm:hidden truncate">{m.shortLabel}</span>
              <span className="relative z-10 hidden sm:inline whitespace-nowrap">{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const ConsoleFrame = (
    <div className="w-full max-w-[1180px] rounded-[28px] p-[7px] sm:p-[10px] bg-gradient-to-b from-[#E9E9EE] via-[#D8D8DF] to-[#E5E5EA] shadow-[0_32px_90px_rgba(0,0,0,0.11),0_4px_16px_rgba(0,0,0,0.04)] border border-white/80">
      <div className="rounded-[20px] bg-white border border-black/[0.08] overflow-hidden flex flex-col">
        {/* macOS Studio Window Title Bar */}
        <div className="min-h-12 py-2 bg-[#F5F5F7]/95 border-b border-black/[0.06] px-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#FF5F56] border border-black/10" />
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#FFBD2E] border border-black/10" />
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#27C93F] border border-black/10" />
            </div>
            <span className="hidden md:inline font-mono text-[11px] text-muted truncate">
              {windowBreadcrumb}
            </span>
          </div>

          {mode === 'console' && (
            <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-black/[0.05] overflow-x-auto no-scrollbar max-w-full">
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const isActive = activeLayerIdx === idx;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => jumpToLayer(idx)}
                    className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-ink shadow-sm font-semibold'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {layer.shortLabel}
                  </button>
                );
              })}
            </div>
          )}

          {mode === 'map' && (
            <span className="font-mono text-[11px] text-muted hidden sm:inline">
              Tap or hover any node to trace upstream &amp; downstream data flow
            </span>
          )}

          {mode === 'stack' && (
            <span className="font-mono text-[11px] text-muted hidden sm:inline">
              Live PostgreSQL Skill Matrix · Filter by Category or Search
            </span>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {isEditMode ? (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1 bg-cobalt text-white text-[11px] font-medium rounded-full hover:bg-cobaltHover"
              >
                <Pencil className="w-3 h-3" />
                <span>Replace Visual</span>
              </button>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald" />
                SYSTEM LIVE
              </span>
            )}
          </div>
        </div>

        {/* Mode Content Switcher */}
        <AnimatePresence mode="wait">
          {mode === 'console' ? (
            <motion.div
              key="mode-console"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 min-h-[430px] sm:min-h-[480px]"
            >
              {/* Left Inspector Panel */}
              <div className="lg:col-span-4 bg-[#FAFAFC] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeLayer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-mono font-semibold border ${activeLayer.badgeClass}`}
                      >
                        {activeLayer.indexLabel}
                      </span>
                      <span className="text-[11px] font-medium text-muted">
                        {activeLayer.subtitle}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-[-0.03em] leading-tight">
                      {activeLayer.title}
                    </h2>

                    <p className="text-sm text-muted leading-relaxed">{activeLayer.description}</p>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {activeLayer.tech.map((t) => (
                        <span
                          key={t}
                          className="px-3 py-1 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="space-y-2 pt-4 border-t border-black/[0.06]">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted">
                    <span>Architecture Tier</span>
                    <span>{activeLayerIdx + 1} of 4</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ARCHITECTURE_LAYERS.map((layer, idx) => (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => jumpToLayer(idx)}
                        aria-label={`Inspect ${layer.title}`}
                        className={`h-1.5 rounded-full transition-all ${
                          idx <= activeLayerIdx ? 'bg-cobalt' : 'bg-black/[0.08]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Retina-Sharp Interactive Architecture Canvas */}
              <div
                className="lg:col-span-8 relative bg-white overflow-hidden"
                style={{
                  backgroundImage: 'radial-gradient(rgba(29, 29, 31, 0.08) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeLayer.id}
                    initial={{ opacity: 0, y: 12, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.99 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full"
                  >
                    <EngineeringConsoleView layerIndex={activeLayerIdx} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          ) : mode === 'map' ? (
            <motion.div
              key="mode-map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <InteractiveSystemMap />
            </motion.div>
          ) : (
            <motion.div
              key="mode-stack"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <LiveStackExplorer />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  // Mobile & Tablet (< 1024px): Distinct Cool Ice-Slate Surface + Horizontal Snap Deck
  if (!isDesktop) {
    return (
      <section
        ref={containerRef}
        className="relative bg-gradient-to-b from-[#F1F5FA] via-[#EAF0F9] to-[#F4F7FC] border-y border-slate-200/80 py-10 sm:py-14"
      >
        <div className="container-editorial space-y-5">
          {ModeToggleBar}

          {isEditMode && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-cobalt text-white text-xs font-medium rounded-full hover:bg-cobaltHover shadow-sm"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Replace Hero Visual</span>
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {mode === 'console' ? (
              <motion.div
                key="mobile-horizontal-deck"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <MobileTabletArchitectureDeck reducedMotion={Boolean(prefersReducedMotion)} />
              </motion.div>
            ) : (
              <motion.div
                key={`mobile-${mode}`}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full flex justify-center"
              >
                {ConsoleFrame}
              </motion.div>
            )}
          </AnimatePresence>

          {captionBlock && (
            <div className="text-center pt-1">
              <EditableBlock
                block={captionBlock.block}
                value={captionBlock.value}
                as="p"
                className="text-xs text-subtle font-medium"
                onUpdated={onCaptionUpdated}
              />
            </div>
          )}
        </div>

        <MediaPickerModal
          isOpen={pickerOpen}
          onClose={() => setPickerOpen(false)}
          category="GENERATED"
          title="Select or Upload Custom Hero Visual"
          onSelect={(selected) => onSelectHeroImage?.(selected)}
        />
      </section>
    );
  }

  if (prefersReducedMotion) {
    return (
      <section
        ref={containerRef}
        className="relative bg-gradient-to-b from-[#F1F5FA] via-[#EAF0F9] to-[#F4F7FC] border-y border-slate-200/80 py-14"
      >
        <div className="container-editorial space-y-4">
          {ModeToggleBar}
          <div className="w-full flex justify-center">{ConsoleFrame}</div>
          {captionBlock && (
            <div className="text-center">
              <EditableBlock
                block={captionBlock.block}
                value={captionBlock.value}
                as="p"
                className="text-xs text-subtle font-medium"
                onUpdated={onCaptionUpdated}
              />
            </div>
          )}
        </div>
        <MediaPickerModal
          isOpen={pickerOpen}
          onClose={() => setPickerOpen(false)}
          category="GENERATED"
          title="Select or Upload Custom Hero Visual"
          onSelect={(selected) => onSelectHeroImage?.(selected)}
        />
      </section>
    );
  }

  // Desktop (lg+): Original 320vh Sticky 3D Perspective Tilt Theater on Ice-Slate Theme
  return (
    <section
      ref={containerRef}
      className="relative h-[320vh] bg-gradient-to-b from-[#F1F5FA] via-[#EAF0F9] to-[#F4F7FC] border-y border-slate-200/80"
    >
      <div
        className="sticky top-16 h-[calc(100vh-4rem)] flex flex-col items-center justify-start pt-4 sm:pt-6 px-4 sm:px-8"
        style={{ perspective: '1400px' }}
      >
        {ModeToggleBar}

        <motion.div
          style={{
            rotateX,
            scale,
            y: translateY,
            transformStyle: 'preserve-3d',
          }}
          className="w-full flex justify-center will-change-transform"
        >
          {ConsoleFrame}
        </motion.div>

        {captionBlock && (
          <div className="mt-4 text-center">
            <EditableBlock
              block={captionBlock.block}
              value={captionBlock.value}
              as="p"
              className="text-xs text-subtle font-medium"
              onUpdated={onCaptionUpdated}
            />
          </div>
        )}
      </div>

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        category="GENERATED"
        title="Select or Upload Custom Hero Visual"
        onSelect={(selected) => onSelectHeroImage?.(selected)}
      />
    </section>
  );
}
