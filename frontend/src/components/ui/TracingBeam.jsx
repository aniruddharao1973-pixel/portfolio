import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

export function TracingBeam({ children, className = '' }) {
  const containerRef = useRef(null);
  const contentRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [svgHeight, setSvgHeight] = useState(400);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.25', 'end 0.75'],
  });

  useEffect(() => {
    const updateHeight = () => {
      if (contentRef.current) {
        setSvgHeight(Math.max(240, contentRef.current.offsetHeight));
      }
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, []);

  const y1 = useSpring(useTransform(scrollYProgress, [0, 0.85], [0, svgHeight]), {
    stiffness: 350,
    damping: 65,
  });

  const y2 = useSpring(useTransform(scrollYProgress, [0, 1], [0, Math.max(40, svgHeight - 140)]), {
    stiffness: 350,
    damping: 65,
  });

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Left vertical tracing beam (responsive on mobile, tablet, and desktop) */}
      <div className="absolute -left-1 md:-left-2 lg:-left-6 top-2 bottom-2 w-6 md:w-8 pointer-events-none">
        <div className="w-3 h-3 md:w-3.5 md:h-3.5 rounded-full bg-white border-2 border-cobalt shadow-[0_0_0_4px_rgba(0,113,227,0.12)] ml-[6px] md:ml-[9px]" />

        <svg
          viewBox={`0 0 24 ${svgHeight}`}
          width="24"
          height={svgHeight}
          className="md:ml-1 block"
          aria-hidden="true"
        >
          <path
            d={`M 12 0 V ${svgHeight}`}
            fill="none"
            stroke="#E5E5EA"
            strokeWidth="2"
          />
          {!prefersReducedMotion && (
            <motion.path
              d={`M 12 0 V ${svgHeight}`}
              fill="none"
              stroke="url(#tracing-beam-gradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
          <defs>
            <motion.linearGradient
              id="tracing-beam-gradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="0"
              y1={y1}
              y2={y2}
            >
              <stop stopColor="#0071E3" stopOpacity="0" />
              <stop offset="0.2" stopColor="#0071E3" />
              <stop offset="0.65" stopColor="#4F46E5" />
              <stop offset="1" stopColor="#188038" stopOpacity="0" />
            </motion.linearGradient>
          </defs>
        </svg>
      </div>

      <div ref={contentRef} className="pl-6 md:pl-8">
        {children}
      </div>
    </div>
  );
}
