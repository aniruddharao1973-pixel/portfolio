import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { EditableProfileField } from '../cms/EditableProfileField.jsx';
import { useSite } from '../../context/SiteContext.jsx';

function ScrollWord({ word, index, total, progress }) {
  const start = index / total;
  const end = Math.min(1, start + 1.4 / total);
  const opacity = useTransform(progress, [start, end], [0.16, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em] text-ink">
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
  });

  const text =
    statement ||
    'Engineering full-stack applications, automated data pipelines, industrial analytics systems, database architectures, and applied AI solutions.';
  const words = text.split(/\s+/).filter(Boolean);

  if (isEditMode) {
    return (
      <section className="py-24 sm:py-32 bg-white border-b border-black/[0.05]">
        <div className="container-editorial max-w-4xl">
          <p className="eyebrow-label mb-4">ENGINEERING STATEMENT (CLICK TO EDIT)</p>
          <EditableProfileField
            field="shortBio"
            label="Engineering Statement"
            value={statement || ''}
            as="p"
            multiline
            className="font-display text-3xl sm:text-5xl font-semibold text-ink leading-[1.16] tracking-[-0.03em]"
          />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="py-24 sm:py-36 bg-white border-b border-black/[0.05]"
    >
      <div className="container-editorial max-w-4xl space-y-6">
        <p className="eyebrow-label">ENGINEERING FOCUS</p>
        {prefersReducedMotion ? (
          <p className="font-display text-3xl sm:text-5xl font-semibold text-ink leading-[1.16] tracking-[-0.03em]">
            {text}
          </p>
        ) : (
          <p className="font-display text-3xl sm:text-5xl font-semibold leading-[1.16] tracking-[-0.03em]">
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
