import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Layout,
  Factory,
  Server,
  Workflow,
  Database,
  Sparkles,
} from 'lucide-react';

const MAP_NODES = [
  {
    id: 'client',
    col: 0,
    row: 0,
    title: 'Web, 3D & Android Clients',
    subtitle: 'Interactive Frontends',
    icon: Layout,
    color: '#0071E3',
    badgeClass: 'bg-blue-50 text-[#0071E3] border-blue-200/70',
    description:
      'Responsive React.js, Vite, Tailwind CSS, Three.js 3D experiences, and native Kotlin Jetpack Compose Android apps.',
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'Kotlin', 'Jetpack Compose'],
  },
  {
    id: 'industrial',
    col: 0,
    row: 1,
    title: 'Industrial & Enterprise Feeds',
    subtitle: 'Live Operational Streams',
    icon: Factory,
    color: '#D97706',
    badgeClass: 'bg-amber-50 text-[#D97706] border-amber-200/70',
    description:
      'Camera feeds for quality inspection, OCR & facial recognition, real-time production events, and enterprise spreadsheets.',
    tech: ['Server-Sent Events', 'Socket.IO', 'ExcelJS', 'SheetJS'],
  },
  {
    id: 'api',
    col: 1,
    row: 0,
    title: 'Application & API Core',
    subtitle: 'REST, Realtime & Auth',
    icon: Server,
    color: '#4F46E5',
    badgeClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
    description:
      'Secure Node.js, Express.js, and FastAPI services with JWT authentication, Zod validation, node-cron jobs, and Prisma ORM.',
    tech: ['Node.js', 'Express.js', 'FastAPI', 'JWT', 'Zod'],
  },
  {
    id: 'etl',
    col: 1,
    row: 1,
    title: 'AI, ML & Vision Pipelines',
    subtitle: 'Applied Intelligence',
    icon: Workflow,
    color: '#188038',
    badgeClass: 'bg-emerald-50 text-[#188038] border-emerald-200/70',
    description:
      'Predictive analytics, object detection, OCR, facial recognition, and local/cloud AI inference pipelines in Python.',
    tech: ['Ultralytics YOLO', 'OpenCV', 'PaddleOCR', 'LightGBM', 'ONNX Runtime'],
  },
  {
    id: 'db',
    col: 2,
    row: 0,
    title: 'Relational Data Layer',
    subtitle: 'Normalized Storage',
    icon: Database,
    color: '#0F766E',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200/70',
    description:
      'Indexed relational schemas, migrations, revision logs, and type-safe Prisma ORM access across PostgreSQL, MySQL, and SQLite.',
    tech: ['PostgreSQL', 'Prisma ORM', 'MySQL', 'SQLite'],
  },
  {
    id: 'ai_bi',
    col: 2,
    row: 1,
    title: 'Cloud, DevOps & Integrations',
    subtitle: 'Production Infrastructure',
    icon: Sparkles,
    color: '#7C3AED',
    badgeClass: 'bg-violet-50 text-violet-600 border-violet-200/70',
    description:
      'Production deployments on Microsoft Azure VM with Nginx, PM2, Certbot, IIS Reverse Proxy, GitHub Actions, AWS SES, and Resend.',
    tech: ['Microsoft Azure VM', 'Nginx', 'PM2', 'Certbot', 'GitHub Actions'],
  },
];

// Coordinates in 900x340 SVG viewBox matching the 3x2 grid centers
const NODE_POS = {
  client: { x: 150, y: 85 },
  industrial: { x: 150, y: 245 },
  api: { x: 450, y: 85 },
  etl: { x: 450, y: 245 },
  db: { x: 750, y: 85 },
  ai_bi: { x: 750, y: 245 },
};

const MAP_EDGES = [
  { id: 'client-api', from: 'client', to: 'api', color: '#0071E3' },
  { id: 'industrial-etl', from: 'industrial', to: 'etl', color: '#D97706' },
  { id: 'api-db', from: 'api', to: 'db', color: '#4F46E5' },
  { id: 'etl-db', from: 'etl', to: 'db', color: '#188038' },
  { id: 'etl-ai', from: 'etl', to: 'ai_bi', color: '#188038' },
  { id: 'api-ai', from: 'api', to: 'ai_bi', color: '#7C3AED' },
  { id: 'db-ai', from: 'db', to: 'ai_bi', color: '#0F766E' },
];

function buildCurvePath(fromId, toId) {
  const a = NODE_POS[fromId];
  const b = NODE_POS[toId];
  if (a.x === b.x) {
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }
  const midX = (a.x + b.x) / 2;
  return `M ${a.x} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`;
}

export function InteractiveSystemMap() {
  const [activeId, setActiveId] = useState('api');

  const activeNode = useMemo(
    () => MAP_NODES.find((n) => n.id === activeId) || MAP_NODES[0],
    [activeId]
  );

  const connectedIds = useMemo(() => {
    const set = new Set([activeId]);
    MAP_EDGES.forEach((edge) => {
      if (edge.from === activeId) set.add(edge.to);
      if (edge.to === activeId) set.add(edge.from);
    });
    return set;
  }, [activeId]);

  const upstreamNames = useMemo(
    () =>
      MAP_EDGES.filter((e) => e.to === activeId)
        .map((e) => MAP_NODES.find((n) => n.id === e.from)?.title)
        .filter(Boolean),
    [activeId]
  );

  const downstreamNames = useMemo(
    () =>
      MAP_EDGES.filter((e) => e.from === activeId)
        .map((e) => MAP_NODES.find((n) => n.id === e.to)?.title)
        .filter(Boolean),
    [activeId]
  );

  return (
    <div className="flex flex-col min-h-[430px] sm:min-h-[480px] bg-white">
      {/* Interactive Blueprint Canvas */}
      <div
        className="relative flex-1 p-5 sm:p-8 flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: 'radial-gradient(rgba(29, 29, 31, 0.08) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="relative w-full max-w-[920px]">
          {/* Animated SVG Edges (visible on md+) */}
          <svg
            viewBox="0 0 900 330"
            className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {MAP_EDGES.map((edge, idx) => {
              const d = buildCurvePath(edge.from, edge.to);
              const isHighlighted = edge.from === activeId || edge.to === activeId;
              return (
                <g key={edge.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={isHighlighted ? edge.color : '#E5E5EA'}
                    strokeOpacity={isHighlighted ? 0.32 : 0.7}
                    strokeWidth={isHighlighted ? '2.25' : '1.5'}
                  />
                  {isHighlighted && (
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={edge.color}
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeDasharray="18 82"
                      initial={{ strokeDashoffset: 100 }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{
                        duration: 1.9,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: idx * 0.15,
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* 3x2 Node Grid (Compact 2-col on mobile, 3-col with animated SVG edges on md+) */}
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-x-10 md:gap-y-12">
            {[0, 1].map((row) =>
              [0, 1, 2].map((col) => {
                const node = MAP_NODES.find((n) => n.col === col && n.row === row);
                if (!node) return null;
                const Icon = node.icon;
                const isSelected = node.id === activeId;
                const isConnected = connectedIds.has(node.id);

                return (
                  <button
                    key={node.id}
                    type="button"
                    onMouseEnter={() => setActiveId(node.id)}
                    onClick={() => setActiveId(node.id)}
                    className={`text-left rounded-[18px] sm:rounded-[20px] p-3.5 sm:p-4 border transition-all duration-200 bg-white relative overflow-hidden ${
                      isSelected
                        ? 'border-cobalt shadow-[0_12px_32px_rgba(0,113,227,0.16)] scale-[1.02]'
                        : isConnected
                        ? 'border-black/[0.12] shadow-sm opacity-100'
                        : 'border-black/[0.06] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[3px]"
                      style={{
                        backgroundColor: isSelected ? node.color : 'transparent',
                      }}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <div className={`p-2 sm:p-2.5 rounded-xl border ${node.badgeClass}`}>
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <span
                        className="w-2 h-2 rounded-full mt-1 shrink-0"
                        style={{ backgroundColor: isSelected ? node.color : '#D1D5DB' }}
                      />
                    </div>
                    <h3 className="font-display font-semibold text-xs sm:text-sm text-ink mt-2.5 sm:mt-3 leading-snug">
                      {node.title}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] font-mono text-muted mt-0.5 truncate">
                      {node.subtitle}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Live Path Inspector */}
      <div className="bg-[#FAFAFC] border-t border-black/[0.06] px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${activeNode.badgeClass}`}>
              SELECTED NODE
            </span>
            <span className="font-display font-semibold text-sm text-ink">{activeNode.title}</span>
            {upstreamNames.length > 0 && (
              <span className="text-[11px] font-mono text-muted">
                ← {upstreamNames.join(', ')}
              </span>
            )}
            {downstreamNames.length > 0 && (
              <span className="text-[11px] font-mono text-cobalt">
                → {downstreamNames.join(', ')}
              </span>
            )}
          </div>
          <p className="text-xs text-muted">{activeNode.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 shrink-0">
          {activeNode.tech.map((t) => (
            <span
              key={t}
              className="px-2.5 py-1 rounded-full bg-white border border-black/[0.06] text-[11px] font-medium text-ink"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
