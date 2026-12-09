import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FolderGit2,
  Briefcase,
  Github,
  BookOpen,
  Award,
} from 'lucide-react';

const SHOWCASE_CARDS = [
  {
    to: '/skills',
    eyebrow: 'Technical Stack',
    title: 'Languages, Data & Cloud Matrix',
    desc: 'Organized capabilities across Python, JS, React, Node.js, FastAPI, PostgreSQL, Azure, and AI.',
    icon: Cpu,
    tint: 'from-[#EFF6FF] to-[#FFFFFF]',
    accent: 'text-[#0071E3] bg-blue-50',
  },
  {
    to: '/projects',
    eyebrow: 'Case Studies',
    title: 'Projects & Interactive Demos',
    desc: 'Prepared for live embedded dashboards, charts, system architectures, and data tables.',
    icon: FolderGit2,
    tint: 'from-[#F5F5F7] to-[#FFFFFF]',
    accent: 'text-ink bg-white',
  },
  {
    to: '/experience',
    eyebrow: 'Career Timeline',
    title: 'Professional Experience',
    desc: 'Verified roles, engineering contributions, technologies applied, and outcomes.',
    icon: Briefcase,
    tint: 'from-[#ECFDF5] to-[#FFFFFF]',
    accent: 'text-[#188038] bg-emerald-50',
  },
  {
    to: '/github',
    eyebrow: 'Live Telemetry',
    title: 'GitHub & Code Activity',
    desc: 'Real-time public repositories, language distribution charts, and recent activity.',
    icon: Github,
    tint: 'from-[#F3F4F6] to-[#FFFFFF]',
    accent: 'text-ink bg-white',
  },
  {
    to: '/blog',
    eyebrow: 'Engineering Writing',
    title: 'Technical Insights & Notes',
    desc: 'Deep dives on data pipelines, manufacturing automation, databases, and applied AI.',
    icon: BookOpen,
    tint: 'from-[#FFFBEB] to-[#FFFFFF]',
    accent: 'text-[#D97706] bg-amber-50',
  },
  {
    to: '/certifications',
    eyebrow: 'Credentials',
    title: 'Education & Certifications',
    desc: 'Academic foundation, verified technical certifications, and supporting documents.',
    icon: Award,
    tint: 'from-[#EEF2FF] to-[#FFFFFF]',
    accent: 'text-indigo-600 bg-indigo-50',
  },
];

export function AppleFeatureCarousel() {
  const railRef = useRef(null);

  const scrollByCard = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 380, behavior: 'smooth' });
  };

  return (
    <section className="py-24 bg-white overflow-x-clip">
      <div className="container-editorial space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <p className="eyebrow-label">EXPLORE THE PORTFOLIO</p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-ink tracking-[-0.035em]">
              Get to know the work.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Scroll showcase left"
              className="w-10 h-10 rounded-full bg-structural border border-black/[0.06] flex items-center justify-center text-ink hover:bg-[#EAEAEF] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Scroll showcase right"
              className="w-10 h-10 rounded-full bg-structural border border-black/[0.06] flex items-center justify-center text-ink hover:bg-[#EAEAEF] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={railRef}
        className="mt-10 flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory px-5 sm:px-8 lg:px-[max(2rem,calc((100vw-1200px)/2+2rem))] pb-6"
      >
        {SHOWCASE_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className={`snap-start shrink-0 w-[300px] sm:w-[370px] h-[410px] rounded-[32px] border border-black/[0.06] bg-gradient-to-b ${card.tint} p-8 flex flex-col justify-between shadow-bento hover:shadow-bento-hover hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden`}
            >
              {/* Subtle geometric studio ornament */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-12 w-56 h-56 rounded-full border border-black/[0.05] opacity-70 group-hover:scale-110 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 -right-4 w-36 h-36 rounded-full border border-cobalt/15 opacity-70"
              />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <span className="eyebrow-label">{card.eyebrow}</span>
                  <span className="font-mono text-[11px] text-subtle">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-ink tracking-tight leading-snug group-hover:text-cobalt transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{card.desc}</p>
              </div>

              <div className="flex items-center justify-between relative z-10">
                <div className={`p-3.5 rounded-2xl border border-black/[0.05] shadow-sm ${card.accent}`}>
                  <Icon className="w-6 h-6" />
                </div>

                <span className="w-10 h-10 rounded-full bg-ink text-white flex items-center justify-center group-hover:bg-cobalt transition-colors shadow-sm">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
