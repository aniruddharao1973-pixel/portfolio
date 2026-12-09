import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import {
  Code2,
  Database,
  Workflow,
  Activity,
  Server,
  Sparkles,
  Cpu,
  Cloud,
  Layers,
} from 'lucide-react';
import { EditableBlock } from '../cms/EditableBlock.jsx';

const SPEC_STYLES = [
  { icon: Code2, bg: 'bg-blue-50', text: 'text-[#0071E3]', accent: 'border-blue-200/70' },
  { icon: Database, bg: 'bg-emerald-50', text: 'text-[#188038]', accent: 'border-emerald-200/70' },
  { icon: Workflow, bg: 'bg-amber-50', text: 'text-[#D97706]', accent: 'border-amber-200/70' },
  { icon: Activity, bg: 'bg-indigo-50', text: 'text-indigo-600', accent: 'border-indigo-200/70' },
  { icon: Server, bg: 'bg-cyan-50', text: 'text-cyan-700', accent: 'border-cyan-200/70' },
  { icon: Sparkles, bg: 'bg-violet-50', text: 'text-violet-600', accent: 'border-violet-200/70' },
  { icon: Cpu, bg: 'bg-rose-50', text: 'text-rose-600', accent: 'border-rose-200/70' },
  { icon: Cloud, bg: 'bg-sky-50', text: 'text-sky-600', accent: 'border-sky-200/70' },
  { icon: Layers, bg: 'bg-teal-50', text: 'text-teal-700', accent: 'border-teal-200/70' },
];

export function StickyCapabilitiesShowcase({
  specializations = [],
  eyebrowBlock,
  headingBlock,
  descBlock,
  onBlockUpdated,
}) {
  const prefersReducedMotion = useReducedMotion();
  const listRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start center', 'end center'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (specializations.length === 0) return;
    const idx = Math.min(
      specializations.length - 1,
      Math.max(0, Math.floor(v * specializations.length))
    );
    setActiveIdx((prev) => (prev === idx ? prev : idx));
  });

  return (
    <section className="bg-structural py-24 sm:py-32 border-b border-black/[0.05]">
      <div className="container-editorial">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky Left Monumental Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <EditableBlock
              block={eyebrowBlock.block}
              value={eyebrowBlock.value}
              as="p"
              className="eyebrow-label"
              onUpdated={onBlockUpdated}
            />
            <EditableBlock
              block={headingBlock.block}
              value={headingBlock.value}
              as="h2"
              className="font-display text-3xl sm:text-5xl font-semibold text-ink tracking-[-0.035em] leading-[1.08]"
              onUpdated={onBlockUpdated}
            />
            <EditableBlock
              block={descBlock.block}
              value={descBlock.value}
              as="p"
              multiline
              className="text-base sm:text-lg text-muted leading-relaxed"
              onUpdated={onBlockUpdated}
            />

            {specializations.length > 0 && (
              <div className="pt-4 flex items-center gap-4">
                <div className="px-4 py-2 rounded-full bg-white border border-black/[0.06] shadow-sm font-mono text-xs font-semibold text-ink">
                  {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(specializations.length).padStart(2, '0')}
                </div>
                <span className="text-xs font-medium text-muted truncate">
                  {specializations[activeIdx]}
                </span>
              </div>
            )}
          </div>

          {/* Right Scroll-Revealed Bento Specification Cards */}
          <div ref={listRef} className="lg:col-span-7 space-y-5">
            {specializations.map((spec, index) => {
              const style = SPEC_STYLES[index % SPEC_STYLES.length];
              const Icon = style.icon;
              const isHighlighted = index === activeIdx;

              return (
                <motion.div
                  key={spec}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`bg-white rounded-[28px] p-7 sm:p-9 border transition-all duration-300 flex items-center justify-between gap-6 ${
                    isHighlighted
                      ? `${style.accent} shadow-bento-hover`
                      : 'border-black/[0.05] shadow-bento'
                  }`}
                >
                  <div className="flex items-center gap-5">
                    <div className={`p-3.5 rounded-[18px] ${style.bg} ${style.text} shrink-0`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <span className="font-mono text-[11px] text-subtle">
                        DISCIPLINE {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                        {spec}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`hidden sm:inline-block w-2.5 h-2.5 rounded-full transition-colors ${
                      isHighlighted ? 'bg-cobalt' : 'bg-black/10'
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
