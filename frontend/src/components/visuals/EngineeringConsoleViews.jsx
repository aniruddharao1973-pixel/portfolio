import { motion } from 'framer-motion';
import {
  Layout,
  ShieldCheck,
  Server,
  Database,
  Cpu,
  Cloud,
  GitBranch,
  BarChart3,
  Sparkles,
  Layers,
  Lock,
  Workflow,
} from 'lucide-react';

export const ARCHITECTURE_LAYERS = [
  {
    id: 'interface',
    indexLabel: '01 / 04',
    filePath: '01-interface-layer.jsx',
    shortLabel: 'Interface',
    title: 'Interface & Experience',
    subtitle: 'Responsive Web, 3D & Mobile',
    description:
      'Component-driven React.js interfaces with Three.js 3D experiences, Framer Motion choreography, and native Kotlin Jetpack Compose Android clients.',
    accent: '#0071E3',
    badgeClass: 'bg-blue-50 text-[#0071E3] border-blue-200/80',
    tech: ['React.js', 'Vite', 'Tailwind CSS', 'Three.js', 'Jetpack Compose'],
  },
  {
    id: 'application',
    indexLabel: '02 / 04',
    filePath: '02-api-services.js',
    shortLabel: 'API Core',
    title: 'Application & API Core',
    subtitle: 'Secure Backend & Real-Time',
    description:
      'Layered REST services with JWT authentication, Zod schema validation, Socket.IO real-time events, Server-Sent Events, and Prisma ORM.',
    accent: '#4F46E5',
    badgeClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
    tech: ['Node.js', 'Express.js', 'FastAPI', 'Socket.IO', 'JWT'],
  },
  {
    id: 'data',
    indexLabel: '03 / 04',
    filePath: '03-data-pipelines.sql',
    shortLabel: 'Data Engine',
    title: 'Database & Document Engine',
    subtitle: 'Relational Architecture & Reporting',
    description:
      'Normalized relational data models across PostgreSQL, MySQL, and SQLite with Prisma ORM, automated ExcelJS/SheetJS pipelines, and PDF generation.',
    accent: '#188038',
    badgeClass: 'bg-emerald-50 text-[#188038] border-emerald-200/80',
    tech: ['PostgreSQL', 'Prisma ORM', 'MySQL', 'SQLite', 'ExcelJS'],
  },
  {
    id: 'intelligence',
    indexLabel: '04 / 04',
    filePath: '04-ai-cloud-ops.yml',
    shortLabel: 'AI & Cloud',
    title: 'AI, Vision & Cloud Ops',
    subtitle: 'Applied ML & Production Hosting',
    description:
      'Computer vision, OCR, facial recognition, predictive ML, and local/cloud AI deployed on Microsoft Azure VM with Nginx, PM2, and Certbot.',
    accent: '#D97706',
    badgeClass: 'bg-amber-50 text-[#D97706] border-amber-200/80',
    tech: ['Ultralytics YOLO', 'OpenCV', 'LightGBM', 'Microsoft Azure VM', 'Nginx'],
  },
];

function AnimatedBeam({ d, color = '#0071E3', delay = 0 }) {
  return (
    <g>
      <path d={d} fill="none" stroke="#E5E5EA" strokeWidth="1.75" strokeLinecap="round" />
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeDasharray="16 84"
        initial={{ strokeDashoffset: 100 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{
          duration: 2.2,
          repeat: Infinity,
          ease: 'linear',
          delay,
        }}
      />
    </g>
  );
}

function InterfaceView() {
  const tree = [
    { name: 'PublicLayout.jsx', tag: 'Frosted Chrome', depth: 0, active: false },
    { name: 'HomePage.jsx', tag: 'Scroll Choreography', depth: 1, active: true },
    { name: 'EditableBlock.jsx', tag: 'Inline CMS', depth: 2, active: false },
    { name: 'SkillsMatrix.jsx', tag: 'Interactive Filter', depth: 2, active: false },
    { name: 'EmbeddedDemo.jsx', tag: 'Recharts + Table', depth: 1, active: false },
  ];

  return (
    <div className="h-full flex flex-col justify-center gap-5 p-6 sm:p-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* Component Tree */}
        <div className="md:col-span-5 bg-[#FAFAFC] border border-black/[0.06] rounded-[18px] p-4 space-y-2.5">
          <div className="flex items-center justify-between pb-2 border-b border-black/[0.06]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Component Tree
            </span>
            <Layout className="w-3.5 h-3.5 text-cobalt" />
          </div>
          <div className="space-y-1.5">
            {tree.map((node, idx) => (
              <motion.div
                key={node.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06 }}
                style={{ marginLeft: `${node.depth * 12}px` }}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] text-xs border transition-colors ${
                  node.active
                    ? 'bg-cobalt/[0.08] border-cobalt/30 text-ink font-medium'
                    : 'bg-white border-black/[0.05] text-muted'
                }`}
              >
                <span className="font-mono text-[11px] truncate">{node.name}</span>
                <span className="text-[10px] text-subtle shrink-0">{node.tag}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Live Responsive Preview Mock */}
        <div className="md:col-span-7 bg-white border border-black/[0.07] rounded-[18px] p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cobalt" />
              <span className="font-mono text-[11px] text-ink font-medium">
                Responsive Viewport · 12-Col Grid
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-cobalt font-mono text-[10px]">
              60 FPS
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-[14px] bg-gradient-to-br from-[#F5F5F7] to-[#EFF6FF] border border-black/[0.05] space-y-2">
              <div className="h-2.5 w-24 rounded-full bg-cobalt/25" />
              <div className="h-4 w-3/4 rounded-full bg-ink/85" />
              <div className="h-2.5 w-1/2 rounded-full bg-black/15" />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {['Design Tokens', 'Framer Motion', 'Inline CMS'].map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08 }}
                  className="p-3 rounded-[12px] bg-[#F5F5F7] border border-black/[0.04] space-y-1.5"
                >
                  <div className="w-5 h-5 rounded-md bg-white border border-black/[0.06] flex items-center justify-center text-cobalt">
                    <Layers className="w-3 h-3" />
                  </div>
                  <p className="text-[11px] font-medium text-ink">{item}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-black/[0.06] text-[11px] font-mono text-muted">
            <span>React 18 · Vite · Tailwind CSS</span>
            <span className="text-emerald font-medium">Accessible · Reduced-Motion Safe</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ApiCoreView() {
  const nodes = [
    { title: 'Client Request', sub: 'REST / JSON', icon: Layout, color: 'text-[#0071E3] bg-blue-50' },
    { title: 'Security Gate', sub: 'Helmet · Rate Limit · JWT', icon: ShieldCheck, color: 'text-indigo-600 bg-indigo-50' },
    { title: 'Service Layer', sub: 'Express.js · FastAPI', icon: Server, color: 'text-indigo-600 bg-indigo-50' },
    { title: 'Data Access', sub: 'Prisma ORM · Zod', icon: Database, color: 'text-[#188038] bg-emerald-50' },
  ];

  return (
    <div className="h-full flex flex-col justify-center gap-6 p-6 sm:p-8">
      <div className="relative">
        {/* Connecting animated SVG signal line */}
        <svg
          viewBox="0 0 640 40"
          className="hidden sm:block w-full h-10 mb-2"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <AnimatedBeam d="M 40 20 L 600 20" color="#4F46E5" />
          <AnimatedBeam d="M 600 28 L 40 28" color="#0071E3" delay={1.1} />
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {nodes.map((node, idx) => {
            const Icon = node.icon;
            return (
              <motion.div
                key={node.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="bg-white border border-black/[0.07] rounded-[18px] p-4 shadow-sm space-y-3"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${node.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">{node.title}</p>
                  <p className="text-[11px] font-mono text-muted mt-0.5">{node.sub}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Endpoint & Auth Contract Bar */}
      <div className="bg-[#FAFAFC] border border-black/[0.06] rounded-[18px] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="flex items-center gap-2.5 bg-white p-3 rounded-[12px] border border-black/[0.05]">
          <Lock className="w-4 h-4 text-indigo-600 shrink-0" />
          <div>
            <p className="font-medium text-ink">HTTP-Only Cookies</p>
            <p className="text-[11px] text-muted">Signed JWT + bcrypt</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 bg-white p-3 rounded-[12px] border border-black/[0.05]">
          <ShieldCheck className="w-4 h-4 text-emerald shrink-0" />
          <div>
            <p className="font-medium text-ink">Zod Validation</p>
            <p className="text-[11px] text-muted">Strict payload schemas</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 bg-white p-3 rounded-[12px] border border-black/[0.05]">
          <GitBranch className="w-4 h-4 text-cobalt shrink-0" />
          <div>
            <p className="font-medium text-ink">Revision History</p>
            <p className="text-[11px] text-muted">Audited CMS mutations</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DataEngineView() {
  const stages = [
    {
      label: 'INGEST',
      title: 'Industrial & App Sources',
      items: ['Manufacturing Telemetry', 'REST & Webhook Feeds', 'Operational Logs'],
      icon: Workflow,
    },
    {
      label: 'TRANSFORM',
      title: 'ETL & Orchestration',
      items: ['Azure Data Factory', 'Azure Logic Apps', 'Python ETL Pipelines'],
      icon: Layers,
    },
    {
      label: 'STORE & ANALYZE',
      title: 'Relational & BI Layer',
      items: ['PostgreSQL · SQL Server', 'Prisma Normalized Schema', 'Power BI Analytics'],
      icon: BarChart3,
    },
  ];

  return (
    <div className="h-full flex flex-col justify-center gap-5 p-6 sm:p-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <motion.div
              key={stage.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.09 }}
              className="bg-white border border-black/[0.07] rounded-[18px] p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-emerald bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  {stage.label}
                </span>
                <Icon className="w-4 h-4 text-emerald" />
              </div>
              <h4 className="font-display font-semibold text-sm text-ink">{stage.title}</h4>
              <ul className="space-y-1.5 pt-1 border-t border-black/[0.05]">
                {stage.items.map((item) => (
                  <li key={item} className="text-xs text-muted flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald/70 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>

      {/* Animated Pipeline Trace */}
      <div className="bg-[#FAFAFC] border border-black/[0.06] rounded-[16px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-ink">
          Sources → Azure Data Factory → PostgreSQL / SQL Server → Power BI
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald">
          <span className="w-2 h-2 rounded-full bg-emerald animate-pulse" />
          Normalized · Indexed · Auditable
        </span>
      </div>
    </div>
  );
}

function IntelligenceCloudView() {
  const pillars = [
    {
      title: 'Computer Vision & Predictive ML',
      desc: 'Automated inspection, anomaly detection, and predictive industrial analytics.',
      icon: Sparkles,
      badge: 'AI / ML',
      color: 'text-amber-600 bg-amber-50',
    },
    {
      title: 'LLM Workflow Integration',
      desc: 'Structured tool-calling, document synthesis, and domain-grounded intelligence.',
      icon: Cpu,
      badge: 'LLM',
      color: 'text-cobalt bg-blue-50',
    },
    {
      title: 'Microsoft Azure & DevOps',
      desc: 'Azure VM deployment with Nginx reverse proxy, HTTPS, PM2 supervision, and Docker.',
      icon: Cloud,
      badge: 'CLOUD OPS',
      color: 'text-emerald bg-emerald-50',
    },
  ];

  return (
    <div className="h-full flex flex-col justify-center gap-5 p-6 sm:p-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.09 }}
              className="bg-white border border-black/[0.07] rounded-[18px] p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${pillar.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-muted bg-structural px-2.5 py-0.5 rounded-full">
                    {pillar.badge}
                  </span>
                </div>
                <h4 className="font-display font-semibold text-sm text-ink">{pillar.title}</h4>
                <p className="text-xs text-muted leading-relaxed">{pillar.desc}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <svg
        viewBox="0 0 640 24"
        className="w-full h-6"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <AnimatedBeam d="M 20 12 L 620 12" color="#D97706" />
      </svg>
    </div>
  );
}

export function EngineeringConsoleView({ layerIndex = 0 }) {
  if (layerIndex === 0) return <InterfaceView />;
  if (layerIndex === 1) return <ApiCoreView />;
  if (layerIndex === 2) return <DataEngineView />;
  return <IntelligenceCloudView />;
}
