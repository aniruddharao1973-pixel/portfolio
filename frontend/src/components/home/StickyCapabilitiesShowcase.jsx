import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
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

const SPEC_META = [
  {
    icon: Code2,
    color: '#0071E3',
    tint: 'rgba(0, 113, 227, 0.14)',
    glow: 'rgba(0, 113, 227, 0.18)',
    badge: 'bg-blue-50 text-[#0071E3] border-blue-200/80',
    subtitle: 'Web Applications & REST APIs',
    desc: 'End-to-end React.js, Vite, Tailwind CSS, Node.js, and Express.js applications engineered for responsiveness, clean architecture, and reliability.',
    tags: ['React.js', 'Vite', 'Node.js', 'Express.js'],
    visual: 'fullstack',
  },
  {
    icon: Workflow,
    color: '#188038',
    tint: 'rgba(24, 128, 56, 0.14)',
    glow: 'rgba(24, 128, 56, 0.18)',
    badge: 'bg-emerald-50 text-[#188038] border-emerald-200/80',
    subtitle: 'CRM, Quotations & Operations',
    desc: 'Enterprise workflow platforms featuring high-density AG Grid tables, Redux Toolkit state management, Socket.IO real-time updates, and Excel/PDF automation.',
    tags: ['Redux Toolkit', 'AG Grid', 'Socket.IO', 'ExcelJS'],
    visual: 'pipeline',
  },
  {
    icon: Cpu,
    color: '#D97706',
    tint: 'rgba(217, 119, 6, 0.14)',
    glow: 'rgba(217, 119, 6, 0.18)',
    badge: 'bg-amber-50 text-[#D97706] border-amber-200/80',
    subtitle: 'Native Android Applications',
    desc: 'Declarative Android apps built with Kotlin, Jetpack Compose, Android SDK, Retrofit, and OkHttp, backed by JWT-secured REST APIs and Gradle CI.',
    tags: ['Kotlin', 'Jetpack Compose', 'Retrofit', 'OkHttp'],
    visual: 'automation',
  },
  {
    icon: Database,
    color: '#0F766E',
    tint: 'rgba(15, 118, 110, 0.14)',
    glow: 'rgba(15, 118, 110, 0.18)',
    badge: 'bg-teal-50 text-teal-700 border-teal-200/80',
    subtitle: 'Relational Modeling & Performance',
    desc: 'Normalized relational database design, safe schema migrations, and type-safe Prisma ORM data access across PostgreSQL, MySQL, and SQLite.',
    tags: ['PostgreSQL', 'Prisma ORM', 'MySQL', 'SQLite'],
    visual: 'database',
  },
  {
    icon: Sparkles,
    color: '#7C3AED',
    tint: 'rgba(124, 58, 237, 0.14)',
    glow: 'rgba(124, 58, 237, 0.18)',
    badge: 'bg-violet-50 text-violet-600 border-violet-200/80',
    subtitle: 'Visual Inspection, OCR & Vision',
    desc: 'Industrial computer vision and AI pipelines for quality inspection, OCR, facial recognition, and real-time production monitoring via Server-Sent Events.',
    tags: ['Ultralytics YOLO', 'OpenCV', 'PaddleOCR', 'InsightFace'],
    visual: 'neural',
  },
  {
    icon: Activity,
    color: '#0284C7',
    tint: 'rgba(2, 132, 199, 0.14)',
    glow: 'rgba(2, 132, 199, 0.18)',
    badge: 'bg-sky-50 text-sky-600 border-sky-200/80',
    subtitle: 'Forecasting & Applied ML',
    desc: 'Predictive analytics and machine learning services powered by Python, FastAPI, LightGBM, Scikit-learn, Pandas, NumPy, ONNX Runtime, and Ollama.',
    tags: ['Python', 'FastAPI', 'LightGBM', 'Scikit-learn'],
    visual: 'trend',
  },
  {
    icon: Layers,
    color: '#4F46E5',
    tint: 'rgba(79, 70, 229, 0.14)',
    glow: 'rgba(79, 70, 229, 0.18)',
    badge: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
    subtitle: 'WebGL & Motion Choreography',
    desc: 'Interactive 3D web experiences and fluid editorial interfaces crafted with Three.js, React Three Fiber, React Three Drei, and Framer Motion.',
    tags: ['Three.js', 'React Three Fiber', 'Framer Motion'],
    visual: 'waveform',
  },
  {
    icon: Cloud,
    color: '#1D1D1F',
    tint: 'rgba(29, 29, 31, 0.10)',
    glow: 'rgba(29, 29, 31, 0.12)',
    badge: 'bg-structural text-ink border-black/10',
    subtitle: 'Cloud Hosting & CI/CD',
    desc: 'Production deployments on Microsoft Azure VM with Nginx, PM2, Certbot SSL/TLS, IIS Reverse Proxy, and automated GitHub Actions pipelines.',
    tags: ['Microsoft Azure VM', 'Nginx', 'PM2', 'GitHub Actions'],
    visual: 'cloud',
  },
];

function RevealVisual({ type, color, hovered, reducedMotion, compact = false }) {
  // 01: Fanned 3-layer UI cards with spring spread
  if (type === 'fullstack') {
    const spread = compact ? 52 : hovered ? 104 : 84;
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className={`relative flex items-center justify-center w-full ${compact ? 'h-24' : 'h-40 max-w-[420px]'}`}>
          <motion.div
            initial={reducedMotion ? false : { x: 0, rotate: 0, opacity: 0 }}
            animate={
              reducedMotion
                ? { x: -spread, rotate: -6, opacity: 1 }
                : { x: -spread, rotate: hovered ? -9 : -6, scale: hovered ? 1.02 : 0.96, opacity: 1 }
            }
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            className={`absolute rounded-[16px] bg-white border border-black/[0.08] shadow-md p-3 space-y-2 ${
              compact ? 'w-28 h-16' : 'w-40 h-24'
            }`}
          >
            <div className="h-2 w-10 rounded-full bg-cobalt/40" />
            <div className="h-2 w-20 rounded-full bg-black/15" />
            <div className="h-2 w-14 rounded-full bg-black/10" />
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { x: 0, rotate: 0, opacity: 0 }}
            animate={
              reducedMotion
                ? { x: spread, rotate: 6, opacity: 1 }
                : { x: spread, rotate: hovered ? 9 : 6, scale: hovered ? 1.02 : 0.96, opacity: 1 }
            }
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            className={`absolute rounded-[16px] bg-white border border-black/[0.08] shadow-md p-3 flex flex-col justify-between ${
              compact ? 'w-28 h-16' : 'w-40 h-24'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="h-2 w-9 rounded-full bg-emerald/50" />
              <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="h-6 rounded-md bg-blue-50 border border-blue-100" />
              <div className="h-6 rounded-md bg-emerald-50 border border-emerald-100" />
              <div className="h-6 rounded-md bg-indigo-50 border border-indigo-100" />
            </div>
          </motion.div>

          <motion.div
            animate={
              reducedMotion
                ? undefined
                : hovered
                ? { y: -6, scale: 1.05 }
                : { y: 0, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            className={`relative z-10 rounded-[18px] bg-white border border-cobalt/35 shadow-xl p-3.5 flex flex-col justify-between ${
              compact ? 'w-36 h-20' : 'w-48 h-28'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FF5F56]" />
                <span className="w-2 h-2 rounded-full bg-[#FFBD2E]" />
                <span className="w-2 h-2 rounded-full bg-[#27C93F]" />
              </div>
              <span className="font-mono text-[9px] text-cobalt font-semibold">UI · API</span>
            </div>
            <div className="space-y-2">
              <motion.div
                animate={reducedMotion ? undefined : { width: ['42%', '88%', '42%'] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="h-2.5 rounded-full bg-cobalt/85"
              />
              <div className="h-1.5 w-3/4 rounded-full bg-black/10" />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // 02: Labeled 4-stage ETL pipeline with glowing packets
  if (type === 'pipeline') {
    const stages = [
      { cx: 36, label: 'INGEST' },
      { cx: 124, label: 'CLEANSE' },
      { cx: 216, label: 'TRANSFORM' },
      { cx: 304, label: 'SERVE' },
    ];
    return (
      <div className="w-full h-full px-5 flex items-center justify-center">
        <svg viewBox="0 0 340 96" className="w-full max-w-[440px] h-28" aria-hidden="true">
          <path d="M 36 42 L 304 42" stroke="#E5E5EA" strokeWidth="3" strokeLinecap="round" />
          {!reducedMotion && (
            <motion.path
              d="M 36 42 L 304 42"
              stroke={color}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="28 82"
              initial={{ strokeDashoffset: 110 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: hovered ? 1.0 : 1.9, repeat: Infinity, ease: 'linear' }}
            />
          )}
          {stages.map((st, i) => (
            <g key={st.label}>
              <motion.circle
                cx={st.cx}
                cy="42"
                r="16"
                fill="#FFFFFF"
                stroke={color}
                strokeWidth="2"
                animate={reducedMotion ? undefined : { scale: [1, 1.12, 1] }}
                transition={{ duration: 2.0, repeat: Infinity, delay: i * 0.35 }}
              />
              <circle cx={st.cx} cy="42" r="5.5" fill={color} />
              <text
                x={st.cx}
                y="78"
                textAnchor="middle"
                fill="#6E6E73"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="600"
              >
                {st.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // 03: Manufacturing Automation — optical scan beam + PLC/Sensor/Actuate nodes
  if (type === 'automation') {
    return (
      <div className="w-full h-full px-5 relative overflow-hidden flex items-center justify-around max-w-[440px] mx-auto">
        {!reducedMotion && (
          <motion.div
            animate={{ x: ['-130%', '230%'] }}
            transition={{ duration: hovered ? 1.3 : 2.3, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-amber-400/25 to-transparent"
          />
        )}
        {[
          { step: 'PLC', sub: 'Signal' },
          { step: 'SENSOR', sub: 'Telemetry' },
          { step: 'ACTUATE', sub: 'Workflow' },
        ].map((item, i) => (
          <motion.div
            key={item.step}
            animate={
              reducedMotion
                ? undefined
                : { y: hovered ? [0, -7, 0] : [0, -4, 0] }
            }
            transition={{ duration: 1.9, repeat: Infinity, delay: i * 0.3 }}
            className="relative z-10 px-4 sm:px-5 py-3.5 rounded-[16px] bg-white border border-amber-200/90 shadow-md text-center space-y-1"
          >
            <span className="block w-2.5 h-2.5 rounded-full bg-amber-500 mx-auto" />
            <span className="block font-mono text-xs font-semibold text-ink">{item.step}</span>
            <span className="block text-[10px] text-muted">{item.sub}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  // 04: Industrial Analytics — animated telemetry equalizer bars
  if (type === 'waveform') {
    const heights = [32, 58, 40, 82, 52, 92, 62, 46, 76, 54, 84];
    return (
      <div className="w-full h-full px-8 py-8 flex items-end justify-between gap-2.5 max-w-[440px] mx-auto">
        {heights.map((h, i) => (
          <motion.span
            key={i}
            style={{ backgroundColor: i % 2 === 0 ? color : '#CBD5E1' }}
            animate={
              reducedMotion
                ? { height: `${h}%` }
                : {
                    height: hovered
                      ? [`${Math.min(96, h + 10)}%`, `${Math.max(22, h * 0.45)}%`, `${Math.min(96, h + 10)}%`]
                      : [`${h * 0.55}%`, `${h}%`, `${h * 0.6}%`],
                  }
            }
            transition={{ duration: hovered ? 1.05 : 1.9, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
            className="flex-1 rounded-full"
          />
        ))}
      </div>
    );
  }

  // 05: Database Development — relational tables + pulsing FK link
  if (type === 'database') {
    return (
      <div className="w-full h-full px-5 flex items-center justify-between gap-4 relative max-w-[440px] mx-auto">
        <svg viewBox="0 0 320 80" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          <path d="M 110 40 L 210 40" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 5" />
          {!reducedMotion && (
            <motion.circle
              cx={110}
              cy={40}
              r={5}
              fill={color}
              initial={{ cx: 110 }}
              animate={{ cx: [110, 210, 110] }}
              transition={{ duration: hovered ? 1.25 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </svg>
        {[
          { title: 'PostgreSQL', rows: ['id · uuid (PK)', 'schema · indexed', 'relations · 3NF'] },
          { title: 'Prisma ORM', rows: ['typed queries', 'migrations', 'pool safe'] },
        ].map((table) => (
          <motion.div
            key={table.title}
            animate={reducedMotion ? undefined : hovered ? { y: -3, scale: 1.03 } : { y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="relative z-10 w-[43%] rounded-[16px] bg-white border border-teal-200/90 p-3.5 shadow-md space-y-2"
          >
            <div className="font-mono text-xs font-semibold text-teal-700">{table.title}</div>
            <div className="space-y-1.5">
              {table.rows.map((r) => (
                <div key={r} className="font-mono text-[10px] text-muted bg-teal-50/70 px-2 py-1 rounded-md">
                  {r}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  // 06: Artificial Intelligence — animated firing neural network
  if (type === 'neural') {
    return (
      <div className="w-full h-full px-6 flex items-center justify-center">
        <svg viewBox="0 0 300 100" className="w-full max-w-[420px] h-32" aria-hidden="true">
          {[
            'M 42 22 L 150 50',
            'M 42 50 L 150 50',
            'M 42 78 L 150 50',
            'M 150 50 L 258 26',
            'M 150 50 L 258 74',
          ].map((d, i) => (
            <g key={d}>
              <path d={d} stroke="#E5E5EA" strokeWidth="1.8" />
              {!reducedMotion && (
                <motion.path
                  d={d}
                  stroke={color}
                  strokeWidth="2.8"
                  strokeDasharray="14 54"
                  initial={{ strokeDashoffset: 68 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: hovered ? 0.95 : 1.8, repeat: Infinity, ease: 'linear', delay: i * 0.22 }}
                />
              )}
            </g>
          ))}
          {[
            [42, 22, 6.5],
            [42, 50, 6.5],
            [42, 78, 6.5],
            [150, 50, 11],
            [258, 26, 7],
            [258, 74, 7],
          ].map(([cx, cy, r], i) => (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill={i === 3 ? color : '#FFFFFF'}
              stroke={color}
              strokeWidth="2.2"
              animate={reducedMotion ? undefined : { scale: [1, 1.18, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </svg>
      </div>
    );
  }

  // 07: Predictive Analytics — animated forecasting spline
  if (type === 'trend') {
    return (
      <div className="w-full h-full px-6 flex items-center justify-center">
        <svg viewBox="0 0 380 100" className="w-full max-w-[440px] h-32" aria-hidden="true">
          <path
            d="M 16 80 Q 86 70 144 52 T 262 34 T 364 16"
            fill="none"
            stroke="#E5E5EA"
            strokeWidth="3"
          />
          <motion.path
            d="M 16 80 Q 86 70 144 52 T 262 34 T 364 16"
            fill="none"
            stroke={color}
            strokeWidth="3.8"
            strokeLinecap="round"
            initial={reducedMotion ? false : { pathLength: 0.15 }}
            animate={reducedMotion ? undefined : { pathLength: [0.15, 1, 0.15] }}
            transition={{ duration: hovered ? 2.1 : 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="364"
            cy="16"
            r="6.5"
            fill={color}
            animate={reducedMotion ? undefined : { scale: [1, 1.5, 1], opacity: [1, 0.45, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </svg>
      </div>
    );
  }

  // 08: Cloud Technologies — floating infrastructure cluster pills
  if (type === 'cloud') {
    return (
      <div className="w-full h-full px-6 flex flex-wrap items-center justify-center gap-3 max-w-[420px] mx-auto">
        {['Azure VM', 'Nginx TLS', 'Certbot', 'PM2'].map((node, i) => (
          <motion.div
            key={node}
            animate={
              reducedMotion
                ? undefined
                : { y: hovered ? [0, -8, 0] : [0, -4, 0] }
            }
            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.25, ease: 'easeInOut' }}
            className="px-4 py-3 rounded-[14px] bg-white border border-blue-200/90 shadow-md flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
            <span className="font-mono text-xs font-semibold text-ink">{node}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  // 09: Software Engineering — animated Git branch & merge flow
  return (
    <div className="w-full h-full px-6 flex items-center justify-center">
      <svg viewBox="0 0 340 84" className="w-full max-w-[440px] h-28" aria-hidden="true">
        <path d="M 24 44 L 316 44" stroke="#D1D5DB" strokeWidth="2.6" />
        <path
          d="M 92 44 C 122 44, 126 18, 158 18 L 214 18 C 244 18, 248 44, 276 44"
          fill="none"
          stroke="#0071E3"
          strokeWidth="2.6"
        />
        {!reducedMotion && (
          <motion.path
            d="M 92 44 C 122 44, 126 18, 158 18 L 214 18 C 244 18, 248 44, 276 44"
            fill="none"
            stroke="#188038"
            strokeWidth="3.4"
            strokeDasharray="18 92"
            initial={{ strokeDashoffset: 110 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: hovered ? 1.15 : 2.1, repeat: Infinity, ease: 'linear' }}
          />
        )}
        {[
          [34, 44, '#1D1D1F'],
          [92, 44, '#1D1D1F'],
          [186, 18, '#0071E3'],
          [276, 44, '#188038'],
          [310, 44, '#1D1D1F'],
        ].map(([cx, cy, fill], i) => (
          <motion.circle
            key={i}
            cx={cx}
            cy={cy}
            r="6.5"
            fill="#FFFFFF"
            stroke={fill}
            strokeWidth="2.4"
            animate={reducedMotion ? undefined : { scale: [1, 1.2, 1] }}
            transition={{ duration: 2.0, repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
      </svg>
    </div>
  );
}

export function StickyCapabilitiesShowcase(props) {
  if (!Array.isArray(props.specializations) || props.specializations.length === 0) {
    return null;
  }
  return <StickyCapabilitiesShowcaseInner {...props} />;
}

function StickyCapabilitiesShowcaseInner({
  specializations = [],
  eyebrowBlock,
  headingBlock,
  descBlock,
  onBlockUpdated,
}) {
  const prefersReducedMotion = useReducedMotion();
  const listContainerRef = useRef(null);
  const itemRefs = useRef([]);
  const stageRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [stageHovered, setStageHovered] = useState(false);

  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  const count = specializations.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const activeSpec = specializations[safeIndex] || '';
  const activeMeta = SPEC_META[safeIndex % SPEC_META.length];
  const ActiveIcon = activeMeta.icon;

  // Scroll-linked vertical progress rail along the left column
  const { scrollYProgress } = useScroll({
    target: listContainerRef,
    offset: ['start center', 'end center'],
    layoutEffect: false,
  });
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.25,
  });

  // Track which specialization is centered in the viewport
  useEffect(() => {
    if (count === 0) return undefined;
    const nodes = itemRefs.current.slice(0, count).filter(Boolean);
    if (nodes.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-index'));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      {
        rootMargin: '-42% 0px -42% 0px',
        threshold: 0.01,
      }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [count]);

  const scrollToDiscipline = (idx) => {
    setActiveIndex(idx);
    const el = itemRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const borderGlow = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, ${activeMeta.color}, transparent 72%)`;
  const surfaceSheen = useMotionTemplate`radial-gradient(440px circle at ${mouseX}px ${mouseY}px, ${activeMeta.tint}, transparent 74%)`;

  const handleStageMouseMove = (e) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  if (count === 0) return null;

  return (
    <section className="relative bg-structural py-20 sm:py-28 border-y border-black/[0.05]">
      <div className="container-editorial">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14 sm:mb-20">
          <div className="lg:col-span-7 space-y-3">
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
          </div>
          <div className="lg:col-span-5">
            <EditableBlock
              block={descBlock.block}
              value={descBlock.value}
              as="p"
              multiline
              className="text-base sm:text-lg text-muted leading-relaxed"
              onUpdated={onBlockUpdated}
            />
          </div>
        </div>

        {/* Sticky Scroll Reveal Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT COLUMN: One-by-One Vertical Scroll Narrative */}
          <div ref={listContainerRef} className="lg:col-span-6 relative pl-7 sm:pl-9">
            {/* Vertical Background Track + Animated Scroll Progress Rail */}
            <div
              aria-hidden="true"
              className="absolute left-2 sm:left-3 top-4 bottom-4 w-[2px] rounded-full bg-black/[0.07]"
            />
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                style={{
                  scaleY: railScaleY,
                  transformOrigin: '50% 0%',
                  backgroundColor: activeMeta.color,
                }}
                className="absolute left-2 sm:left-3 top-4 bottom-4 w-[2px] rounded-full transition-colors duration-500"
              />
            )}

            <div className="space-y-8 lg:space-y-0">
              {specializations.map((spec, idx) => {
                const meta = SPEC_META[idx % SPEC_META.length];
                const Icon = meta.icon;
                const isActive = idx === safeIndex;

                return (
                  <motion.div
                    key={spec}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    data-index={idx}
                    onClick={() => scrollToDiscipline(idx)}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            opacity: isActive ? 1 : 0.34,
                            x: isActive ? 4 : 0,
                          }
                    }
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="relative cursor-pointer lg:min-h-[42vh] flex flex-col justify-center py-4 lg:py-8 group"
                  >
                    {/* Glowing Node on Vertical Rail */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] sm:-left-[29px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 bg-white transition-all duration-300"
                      style={{
                        borderColor: isActive ? meta.color : 'rgba(29,29,31,0.18)',
                        backgroundColor: isActive ? meta.color : '#FFFFFF',
                        boxShadow: isActive ? `0 0 0 6px ${meta.tint}` : 'none',
                      }}
                    />

                    <div className="space-y-3.5">
                      {/* Index + Icon Row */}
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-9 h-9 rounded-2xl border flex items-center justify-center transition-transform duration-300 ${
                            isActive ? `${meta.badge} scale-105` : 'bg-white text-muted border-black/[0.08]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="font-mono text-xs tracking-wider uppercase text-subtle">
                          {String(idx + 1).padStart(2, '0')} · {meta.subtitle}
                        </span>
                      </div>

                      {/* Discipline Title */}
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight leading-tight">
                        {spec}
                      </h3>

                      {/* Description */}
                      <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl">
                        {meta.desc}
                      </p>

                      {/* Stack Pills */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {meta.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                              isActive
                                ? 'bg-white text-ink border border-black/[0.08] shadow-sm'
                                : 'bg-white/60 text-muted border border-black/[0.04]'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Mobile-Only Inline Animated Visual */}
                      <div className="lg:hidden mt-4 h-40 rounded-[22px] bg-white border border-black/[0.06] shadow-bento overflow-hidden">
                        <RevealVisual
                          type={meta.visual}
                          color={meta.color}
                          hovered={isActive}
                          reducedMotion={Boolean(prefersReducedMotion)}
                          compact
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Pinned Floating Apple Visual Stage (Desktop) */}
          <div className="hidden lg:block lg:col-span-6 lg:sticky lg:top-24">
            <div
              ref={stageRef}
              onMouseEnter={() => setStageHovered(true)}
              onMouseLeave={() => {
                setStageHovered(false);
                mouseX.set(-200);
                mouseY.set(-200);
              }}
              onMouseMove={handleStageMouseMove}
              className="group relative rounded-[34px] p-[2px] transition-all duration-500"
              style={{
                background: `linear-gradient(135deg, ${activeMeta.color}55, rgba(0,0,0,0.06) 55%, ${activeMeta.color}30)`,
              }}
            >
              {/* Aceternity Mouse-Tracking Border Glow */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: borderGlow }}
                  className="pointer-events-none absolute inset-0 rounded-[34px] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                />
              )}

              <div className="relative rounded-[32px] bg-white p-7 shadow-[0_28px_72px_-24px_rgba(0,0,0,0.14)] overflow-hidden">
                {/* Dynamic Ambient Color Aura */}
                <motion.div
                  aria-hidden="true"
                  animate={{ backgroundColor: activeMeta.glow }}
                  transition={{ duration: 0.6 }}
                  className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-55"
                />

                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: surfaceSheen }}
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />
                )}

                {/* Stage Top Bar */}
                <div className="relative z-10 flex items-center justify-between gap-4 pb-5 border-b border-black/[0.06]">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full transition-colors duration-300"
                      style={{ backgroundColor: activeMeta.color }}
                    />
                    <span className="font-mono text-xs font-semibold text-ink">
                      {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                    </span>
                    <span className="text-xs text-muted">· {activeMeta.subtitle}</span>
                  </div>

                  {/* Clickable Jump Dots */}
                  <div className="flex items-center gap-1.5">
                    {specializations.map((spec, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={spec}
                          type="button"
                          onClick={() => scrollToDiscipline(idx)}
                          aria-label={`Scroll to ${spec}`}
                          className="h-1.5 rounded-full transition-all duration-300"
                          style={{
                            width: active ? 20 : 6,
                            backgroundColor: active ? activeMeta.color : 'rgba(29,29,31,0.16)',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Morphing Animated Hero Stage */}
                <div className="relative z-10 my-6 h-[290px] rounded-[24px] bg-[#F7F8FA] border border-black/[0.06] overflow-hidden flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-45"
                    style={{
                      backgroundImage:
                        'radial-gradient(rgba(29,29,31,0.09) 1px, transparent 1px)',
                      backgroundSize: '18px 18px',
                    }}
                  />

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSpec}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: 18, scale: 0.96, filter: 'blur(6px)' }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                      exit={
                        prefersReducedMotion
                          ? undefined
                          : { opacity: 0, y: -14, scale: 0.97, filter: 'blur(4px)' }
                      }
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      className="relative z-10 w-full h-full"
                    >
                      <RevealVisual
                        type={activeMeta.visual}
                        color={activeMeta.color}
                        hovered={stageHovered}
                        reducedMotion={Boolean(prefersReducedMotion)}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Stage Footer Caption */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`caption-${activeSpec}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.28 }}
                    className="relative z-10 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2.5 rounded-2xl border shrink-0 ${activeMeta.badge}`}>
                        <ActiveIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold text-ink truncate">
                          {activeSpec}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {activeMeta.tags.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-[10px] uppercase tracking-wider text-subtle shrink-0">
                      Scroll to explore
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
