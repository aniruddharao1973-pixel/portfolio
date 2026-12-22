import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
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
    title: 'Full-Stack, Android & AI Matrix',
    desc: 'Consolidated capabilities across React.js, Node.js, Python, Kotlin, PostgreSQL, Azure VM, and Computer Vision.',
    modalDetails:
      'Explore a structured, searchable capability matrix organized into 8 engineering categories—spanning programming languages, frontend & backend frameworks, relational databases, Android development, AI/ML & computer vision, cloud & DevOps, and integrations.',
    highlights: [
      'JavaScript, Python & Kotlin',
      'React.js, Vite, Node.js, Express.js & FastAPI',
      'PostgreSQL, Prisma ORM, MySQL & SQLite',
      'Jetpack Compose, Ultralytics YOLO, OpenCV & Microsoft Azure VM',
    ],
    ctaLabel: 'Open Technical Skills',
    icon: Cpu,
    tint: 'from-[#EFF6FF] to-[#FFFFFF]',
    accent: 'text-[#0071E3] bg-blue-50',
  },
  {
    to: '/projects',
    eyebrow: 'Case Studies',
    title: '6 Engineering Projects',
    desc: 'Personal and enterprise applications spanning Android, CRM systems, 3D CMS, and industrial AI.',
    modalDetails:
      'Explore six real-world engineering projects managed dynamically in PostgreSQL—including CASHCUE (Personal Project), KAUSHALAM, MICROLOGIC EDGE, MTS NAYATI, PORTOFOLIO, and an Industrial AI, ML & Computer Vision Platform.',
    highlights: [
      'CASHCUE — Personal Project (Android + Web)',
      'KAUSHALAM, MICROLOGIC EDGE & MTS NAYATI enterprise platforms',
      'PORTOFOLIO — Dynamic 3D Full-Stack CMS on Azure VM',
      'Industrial AI, Machine Learning & Computer Vision Platform',
    ],
    ctaLabel: 'Visit Projects Section',
    icon: FolderGit2,
    tint: 'from-[#F5F5F7] to-[#FFFFFF]',
    accent: 'text-ink bg-white',
  },
  {
    to: '/experience',
    eyebrow: 'Career Timeline',
    title: 'Professional Experience',
    desc: 'Verified roles, engineering contributions, technologies applied, and outcomes.',
    modalDetails:
      'A chronological engineering timeline presenting verified roles, key contributions, responsibilities, achievements, and production technologies—traced smoothly as you scroll.',
    highlights: [
      'Verified career entries published via CMS',
      'Structured responsibilities & contributions',
      'Technology stack tagging per role',
      'Scroll-tracked Tracing Beam timeline',
    ],
    ctaLabel: 'View Experience Timeline',
    icon: Briefcase,
    tint: 'from-[#ECFDF5] to-[#FFFFFF]',
    accent: 'text-[#188038] bg-emerald-50',
  },
  {
    to: '/github',
    eyebrow: 'Live Telemetry',
    title: 'GitHub & Code Activity',
    desc: 'Real-time public repositories, language distribution charts, and recent activity.',
    modalDetails:
      'Connects directly to the live GitHub REST API using your configured username—displaying real public repositories, computed language distribution charts, and recent public events with graceful fallback states.',
    highlights: [
      'Live GitHub REST API integration',
      'Interactive language distribution chart',
      'Featured & recently updated repositories',
      'Zero fabricated contribution statistics',
    ],
    ctaLabel: 'Inspect GitHub Activity',
    icon: Github,
    tint: 'from-[#F3F4F6] to-[#FFFFFF]',
    accent: 'text-ink bg-white',
  },
  {
    to: '/blog',
    eyebrow: 'Engineering Writing',
    title: 'Technical Insights & Notes',
    desc: 'Deep dives on data pipelines, manufacturing automation, databases, and applied AI.',
    modalDetails:
      'A full technical publishing platform organized across 8 engineering categories—supporting rich-text authoring, code blocks, tags, search, pagination, and per-article SEO metadata.',
    highlights: [
      '8 dedicated engineering & AI categories',
      'Full rich-text CMS editor with HTML sanitization',
      'Instant search, category filters & pagination',
      'Dynamic XML sitemap & Open Graph metadata',
    ],
    ctaLabel: 'Browse Technical Insights',
    icon: BookOpen,
    tint: 'from-[#FFFBEB] to-[#FFFFFF]',
    accent: 'text-[#D97706] bg-amber-50',
  },
  {
    to: '/certifications',
    eyebrow: 'Credentials',
    title: 'Education & Certifications',
    desc: 'Academic foundation, verified technical certifications, and supporting documents.',
    modalDetails:
      'Dedicated sections for academic degrees, specializations, technical certifications, credential IDs, verification links, and downloadable PDF certificates.',
    highlights: [
      'Filterable certification categories',
      'Direct verification links & credential IDs',
      'Supporting PDF & certificate image previews',
      'Manageable ordering & publish controls',
    ],
    ctaLabel: 'Explore Certifications',
    icon: Award,
    tint: 'from-[#EEF2FF] to-[#FFFFFF]',
    accent: 'text-indigo-600 bg-indigo-50',
  },
];

export function AppleFeatureCarousel() {
  const railRef = useRef(null);
  const [selectedCard, setSelectedCard] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedCard(null);
    };
    if (selectedCard) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedCard]);

  const scrollByCard = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 390, behavior: 'smooth' });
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
            <button
              key={card.to}
              type="button"
              onClick={() => setSelectedCard(card)}
              className={`text-left snap-start shrink-0 w-[84vw] max-w-[320px] sm:w-[370px] sm:max-w-none h-[370px] sm:h-[410px] rounded-[32px] border border-black/[0.06] bg-gradient-to-b ${card.tint} p-7 sm:p-8 flex flex-col justify-between shadow-bento hover:shadow-bento-hover hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden`}
            >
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
                  <span className="font-mono text-[11px] text-subtle">0{idx + 1}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-ink tracking-tight leading-snug group-hover:text-cobalt transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{card.desc}</p>
              </div>

              <div className="flex items-center justify-between relative z-10 w-full">
                <div className={`p-3.5 rounded-2xl border border-black/[0.05] shadow-sm ${card.accent}`}>
                  <Icon className="w-6 h-6" />
                </div>

                <span className="w-10 h-10 rounded-full bg-ink text-white flex items-center justify-center group-hover:bg-cobalt group-hover:rotate-90 transition-all duration-300 shadow-sm">
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Apple-Style Expandable Preview Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-[80] bg-black/40 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[32px] border border-black/[0.06] shadow-2xl max-w-2xl w-full p-7 sm:p-10 space-y-6 relative max-h-[88vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                aria-label="Close preview"
                className="absolute top-6 right-6 w-9 h-9 rounded-full bg-structural flex items-center justify-center text-ink hover:bg-[#E5E5EA] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2 pr-10">
                <span className="eyebrow-label">{selectedCard.eyebrow}</span>
                <h3 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-[-0.03em]">
                  {selectedCard.title}
                </h3>
              </div>

              <p className="text-base text-muted leading-relaxed">{selectedCard.modalDetails}</p>

              <div className="p-6 rounded-[24px] bg-structural space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                  What&apos;s Included
                </p>
                <ul className="space-y-2 text-sm text-ink/90">
                  {selectedCard.highlights.map((hl) => (
                    <li key={hl} className="flex items-center gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-cobalt shrink-0" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  className="arch-btn-secondary"
                >
                  Close
                </button>
                <Link
                  to={selectedCard.to}
                  onClick={() => setSelectedCard(null)}
                  className="arch-btn-primary"
                >
                  <span>{selectedCard.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
