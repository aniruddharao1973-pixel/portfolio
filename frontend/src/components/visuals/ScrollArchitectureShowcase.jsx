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
import { ChevronDown, Layers, Pencil } from 'lucide-react';
import {
  ARCHITECTURE_LAYERS,
  ArchitectureMonolithScene,
} from './ArchitectureMonolithScene.jsx';
import { EditableBlock } from '../cms/EditableBlock.jsx';
import { EditableImage } from '../cms/EditableImage.jsx';
import { MediaPickerModal } from '../cms/MediaPickerModal.jsx';
import { useSite } from '../../context/SiteContext.jsx';

const LAYER_SCROLL_TARGETS = [0.23, 0.41, 0.59, 0.77];

function resolveStage(p) {
  if (p < 0.11) return { phase: 'intro', layerIndex: 0 };
  if (p < 0.31) return { phase: 'layer', layerIndex: 0 };
  if (p < 0.49) return { phase: 'layer', layerIndex: 1 };
  if (p < 0.67) return { phase: 'layer', layerIndex: 2 };
  if (p < 0.85) return { phase: 'layer', layerIndex: 3 };
  return { phase: 'outro', layerIndex: 3 };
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
  const progressRef = useRef(0);

  const [stage, setStage] = useState({ phase: 'intro', layerIndex: 0 });
  const [manualLayer, setManualLayer] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 28,
    restDelta: 0.001,
  });

  // Transitions smoothly from framed showcase -> true 100vw full-bleed Apple keynote viewport -> framed emergence
  const frameScale = useTransform(smoothProgress, [0, 0.12, 0.86, 1], [0.94, 1, 1, 0.94]);
  const frameRadius = useTransform(smoothProgress, [0, 0.12, 0.86, 1], [36, 0, 0, 36]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (prefersReducedMotion) return;
    progressRef.current = latest;
    const next = resolveStage(latest);
    setStage((prev) =>
      prev.phase === next.phase && prev.layerIndex === next.layerIndex ? prev : next
    );
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      progressRef.current = LAYER_SCROLL_TARGETS[manualLayer];
    }
  }, [prefersReducedMotion, manualLayer]);

  const scrollToLayer = (idx) => {
    if (prefersReducedMotion) {
      setManualLayer(idx);
      progressRef.current = LAYER_SCROLL_TARGETS[idx];
      return;
    }
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollableDistance = Math.max(1, containerRef.current.offsetHeight - window.innerHeight);
    const targetY = docTop + scrollableDistance * LAYER_SCROLL_TARGETS[idx];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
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

  if (prefersReducedMotion) {
    const activeLayer = ARCHITECTURE_LAYERS[manualLayer];
    return (
      <section className="container-editorial pb-20">
        <div className="relative rounded-[32px] border border-black/[0.06] bg-gradient-to-b from-white via-[#F7F8FA] to-[#EEF3FB] shadow-bento p-6 sm:p-10 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono border ${activeLayer.badgeBg}`}>
                {activeLayer.indexLabel}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
                {activeLayer.title}
              </h2>
              <p className="text-base text-muted leading-relaxed">{activeLayer.description}</p>
              <div className="flex flex-wrap gap-2">
                {activeLayer.tech.map((t) => (
                  <span key={t} className="px-3 py-1 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-ink">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7 h-[360px]">
              <ArchitectureMonolithScene progressRef={progressRef} activeIndex={manualLayer} />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {ARCHITECTURE_LAYERS.map((layer, idx) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => scrollToLayer(idx)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  manualLayer === idx
                    ? 'bg-ink text-white shadow-sm'
                    : 'bg-white text-muted border border-black/[0.06] hover:text-ink'
                }`}
              >
                {layer.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const activeLayer = ARCHITECTURE_LAYERS[stage.layerIndex];

  return (
    <section ref={containerRef} className="relative h-[400vh] bg-white">
      <div className="sticky top-16 h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden">
        <motion.div
          style={{ scale: frameScale, borderRadius: frameRadius }}
          className="relative w-full h-full bg-gradient-to-b from-[#FFFFFF] via-[#F6F8FB] to-[#EBF2FC] border border-black/[0.06] shadow-[0_24px_80px_rgba(0,0,0,0.06)] overflow-hidden"
        >
          {/* Studio ambient light */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(50% 55% at 64% 50%, rgba(0, 113, 227, 0.09) 0%, rgba(255,255,255,0) 75%)',
            }}
          />

          {/* Top Bar */}
          <div className="absolute top-0 inset-x-0 z-20 container-editorial pt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-black/[0.06] shadow-sm">
              <Layers className="w-3.5 h-3.5 text-cobalt" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                Architecture in Motion
              </span>
            </div>

            <div className="flex items-center gap-3">
              {captionBlock && (
                <div className="hidden md:block">
                  <EditableBlock
                    block={captionBlock.block}
                    value={captionBlock.value}
                    as="span"
                    className="text-xs text-muted font-medium"
                    onUpdated={onCaptionUpdated}
                  />
                </div>
              )}

              {isEditMode && (
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-cobalt text-white text-xs font-medium rounded-full shadow-md hover:bg-cobaltHover"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Upload Hero Visual</span>
                </button>
              )}
            </div>
          </div>

          {/* 3D Monolith Canvas */}
          <div className="absolute inset-0 lg:left-[24%] z-10">
            <ArchitectureMonolithScene progressRef={progressRef} activeIndex={stage.layerIndex} />
          </div>

          {/* Keynote Callout Overlay */}
          <div className="relative z-20 h-full container-editorial pointer-events-none flex items-center pb-14 pt-14">
            <div className="max-w-lg pointer-events-auto">
              <AnimatePresence mode="wait">
                {stage.phase === 'intro' ? (
                  <motion.div
                    key="intro"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white/85 backdrop-blur-2xl border border-black/[0.06] rounded-[28px] p-7 sm:p-9 shadow-bento space-y-3.5"
                  >
                    <span className="eyebrow-label">FOUR ENGINEERED LAYERS</span>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-[-0.03em] leading-[1.1]">
                      Designed from silicon logic to human interface.
                    </h2>
                    <p className="text-sm sm:text-base text-muted leading-relaxed">
                      Keep scrolling to expand the architecture and step inside each engineering tier.
                    </p>
                    <div className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-cobalt">
                      <span>Scroll to dive in</span>
                      <ChevronDown className="w-4 h-4 animate-bounce" />
                    </div>
                  </motion.div>
                ) : stage.phase === 'outro' ? (
                  <motion.div
                    key="outro"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white/85 backdrop-blur-2xl border border-black/[0.06] rounded-[28px] p-7 sm:p-9 shadow-bento space-y-3"
                  >
                    <span className="eyebrow-label text-emerald">SYSTEM UNIFIED</span>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-[-0.03em] leading-[1.1]">
                      One cohesive system. Ready for scale.
                    </h2>
                    <p className="text-sm sm:text-base text-muted leading-relaxed">
                      Emerging back into the full portfolio overview.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeLayer.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-white/88 backdrop-blur-2xl border border-black/[0.06] rounded-[28px] p-7 sm:p-9 shadow-bento space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-mono font-semibold border ${activeLayer.badgeBg}`}
                      >
                        {activeLayer.indexLabel}
                      </span>
                      <span className="text-xs font-medium text-muted">{activeLayer.subtitle}</span>
                    </div>

                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-[-0.03em] leading-[1.1]">
                      {activeLayer.title}
                    </h2>

                    <p className="text-sm sm:text-base text-muted leading-relaxed">
                      {activeLayer.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeLayer.tech.map((item) => (
                        <span
                          key={item}
                          className="px-3 py-1 rounded-full bg-structural border border-black/[0.05] text-xs font-medium text-ink"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Vertical Chapter Dots */}
          <div className="hidden md:flex flex-col items-center gap-2.5 absolute right-6 top-1/2 -translate-y-1/2 z-30">
            {ARCHITECTURE_LAYERS.map((layer, idx) => {
              const active = stage.phase === 'layer' && stage.layerIndex === idx;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => scrollToLayer(idx)}
                  aria-label={`Jump to ${layer.title}`}
                  className={`w-2 rounded-full transition-all duration-300 ${
                    active ? 'h-7 bg-cobalt' : 'h-2 bg-black/20 hover:bg-black/40'
                  }`}
                />
              );
            })}
          </div>

          {/* Bottom Floating Chapter Dock */}
          <div className="absolute bottom-5 sm:bottom-7 inset-x-0 z-30 flex justify-center px-4">
            <div className="inline-flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-full bg-white/90 backdrop-blur-xl border border-black/[0.07] shadow-bento">
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const isActive = stage.phase === 'layer' && stage.layerIndex === idx;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => scrollToLayer(idx)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-ink text-white shadow-sm'
                        : 'text-muted hover:text-ink hover:bg-structural/80'
                    }`}
                  >
                    {layer.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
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
