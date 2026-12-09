import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export function FlipWords({ words = [], duration = 2800, className = '' }) {
  const prefersReducedMotion = useReducedMotion();
  const safeWords = Array.isArray(words) && words.length > 0 ? words : ['Full-Stack Engineering'];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || safeWords.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % safeWords.length);
    }, duration);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, safeWords.length, duration]);

  const currentWord = safeWords[index % safeWords.length];

  if (prefersReducedMotion) {
    return <span className={`inline-block font-semibold text-cobalt ${className}`}>{currentWord}</span>;
  }

  return (
    <span className={`inline-flex relative align-baseline overflow-hidden ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={currentWord}
          initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block font-semibold text-cobalt"
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
