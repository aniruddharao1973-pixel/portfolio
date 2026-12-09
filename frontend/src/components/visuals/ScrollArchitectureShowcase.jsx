import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Cpu, Layers, Network, Pencil } from 'lucide-react';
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
  { id: 'console', label: 'Architecture Console', icon: Layers },
  { id: 'map', label: 'System Map', icon: Network },
  { id: 'stack', label: 'Live Stack Explorer', icon: Cpu },
];

function resolveLayerIndex(p) {
  if (p < 0.31) return 0;
  if (p < 0.54) return 1;
  if (p < 0.76) return 2;
  return 3;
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

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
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
    if (prefersReducedMotion || mode !== 'console') return;
    const nextIdx = resolveLayerIndex(latest);
    setActiveLayerIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const jumpToLayer = (idx) => {
    setActiveLayerIdx(idx);
    if (prefersReducedMotion || !containerRef.current) return;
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
      <section className="container-editorial pb-20 space-y-3">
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
    <div className="mb-4 flex justify-center">
      <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full bg-[#F5F5F7] border border-black/[0.06] shadow-sm">
        {SHOWCASE_MODES.map((m) => {
          const Icon = m.icon;
          const isActive = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="showcaseModePill"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 bg-white rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-black/[0.04]"
                />
              )}
              <Icon className={`w-3.5 h-3.5 relative z-10 ${isActive ? 'text-cobalt' : ''}`} />
              <span className="relative z-10">{m.label}</span>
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
        <div className="h-12 bg-[#F5F5F7]/95 border-b border-black/[0.06] px-4 sm:px-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-black/10" />
              <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-black/10" />
              <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-black/10" />
            </div>
            <span className="hidden md:inline font-mono text-[11px] text-muted truncate">
              {windowBreadcrumb}
            </span>
          </div>

          {/* Mode 1 Layer Controls (kept unchanged) */}
          {mode === 'console' && (
            <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-black/[0.05]">
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const isActive = activeLayerIdx === idx;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => jumpToLayer(idx)}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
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
              Hover or click any node to trace upstream &amp; downstream data flow
            </span>
          )}

          {mode === 'stack' && (
            <span className="font-mono text-[11px] text-muted hidden sm:inline">
              Live PostgreSQL Skill Matrix · Filter by Category or Search
            </span>
          )}

          <div className="hidden sm:flex items-center gap-2 shrink-0">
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
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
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

  if (prefersReducedMotion) {
    return (
      <section className="container-editorial pb-20 space-y-4">
        {ModeToggleBar}
        {ConsoleFrame}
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

  return (
    <section ref={containerRef} className="relative h-[320vh] bg-white">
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
