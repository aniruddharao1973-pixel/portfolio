import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { EditableProfileField } from '../cms/EditableProfileField.jsx';
import { useSite } from '../../context/SiteContext.jsx';

function ScrollWord({ word, index, total, progress }) {
  const start = index / total;
  const end = Math.min(1, start + 1.4 / total);
  const opacity = useTransform(progress, [start, end], [0.22, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em] text-white">
      {word}
    </motion.span>
  );
}

export function ScrollRevealStatement({ statement }) {
  const { isEditMode } = useSite();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.78', 'end 0.55'],
    layoutEffect: false,
  });

  const text =
    statement ||
    'Engineering full-stack applications, automated data pipelines, industrial analytics systems, database architectures, and applied AI solutions.';
  const words = text.split(/\s+/).filter(Boolean);

  if (isEditMode) {
    return (
      <section ref={sectionRef} className="relative py-20 sm:py-32 bg-[#0B1120] text-white border-y border-white/[0.08] overflow-hidden">
        <div className="container-editorial max-w-4xl relative z-10">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA] mb-4">
            ENGINEERING STATEMENT (CLICK TO EDIT)
          </p>
          <EditableProfileField
            field="shortBio"
            label="Engineering Statement"
            value={statement || ''}
            as="p"
            multiline
            className="font-display text-2xl sm:text-5xl font-semibold text-white leading-[1.18] tracking-[-0.03em]"
          />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative py-20 sm:py-32 bg-[#0B1120] text-white border-y border-white/[0.08] overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] opacity-45"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,113,227,0.34) 0%, rgba(16,185,129,0.12) 50%, rgba(11,17,32,0) 75%)',
        }}
      />
      <div className="container-editorial max-w-4xl space-y-5 relative z-10">
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60A5FA]">
          ENGINEERING FOCUS
        </p>
        {prefersReducedMotion ? (
          <p className="font-display text-2xl sm:text-5xl font-semibold text-white leading-[1.18] tracking-[-0.03em]">
            {text}
          </p>
        ) : (
          <p className="font-display text-2xl sm:text-5xl font-semibold leading-[1.18] tracking-[-0.03em]">
            {words.map((word, idx) => (
              <ScrollWord
                key={`${word}-${idx}`}
                word={word}
                index={idx}
                total={words.length}
                progress={scrollYProgress}
              />
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
