import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ArrowRight, FolderGit2, X, User } from 'lucide-react';
import { skillsApi, projectsApi } from '../../services/api.js';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { isPersonalProject, projectMatchesSkill } from '../../utils/projectVisuals.js';

export function SkillsPage() {
  const { getBlock, updateBlockState } = usePageContent('skills');
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSlug, setActiveSlug] = useState('ALL');
  const [query, setQuery] = useState('');
  const [hoveredCatId, setHoveredCatId] = useState(null);
  const [selectedSkill, setSelectedSkill] = useState(null);

  const eyebrow = getBlock('header', 'eyebrow', 'TECHNICAL MATRIX');
  const heading = getBlock('header', 'heading', 'Technologies & Engineering Stack');
  const subtitle = getBlock('header', 'subtitle', '');

  useEffect(() => {
    Promise.all([
      skillsApi.list(false).catch(() => ({ data: [] })),
      projectsApi.list({}).catch(() => ({ data: [] })),
    ])
      .then(([skillsRes, projectsRes]) => {
        setCategories(skillsRes.data || []);
        setProjects(projectsRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const visibleCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((cat) => activeSlug === 'ALL' || cat.slug === activeSlug)
      .map((cat) => ({
        ...cat,
        skills: (cat.skills || []).filter(
          (skill) =>
            !q ||
            skill.name.toLowerCase().includes(q) ||
            (skill.description || '').toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => (q ? cat.skills.length > 0 : cat.skills.length > 0 || activeSlug === cat.slug));
  }, [categories, activeSlug, query]);

  const filterTabs = [
    { id: 'ALL', slug: 'ALL', name: 'All Categories' },
    ...categories.filter((c) => (c.skills || []).length > 0),
  ];

  const matchingProjects = useMemo(() => {
    if (!selectedSkill) return [];
    return projects.filter((p) => projectMatchesSkill(p, selectedSkill.name));
  }, [projects, selectedSkill]);

  return (
    <div className="container-editorial py-16 space-y-10">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-white/80 backdrop-blur-sm border border-black/[0.06] rounded-2xl sm:rounded-full w-full sm:w-fit max-w-full shadow-sm">
          {filterTabs.map((tab) => {
            const active = activeSlug === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => setActiveSlug(tab.slug)}
                className={`relative px-4 py-1.5 text-xs font-medium rounded-full transition-colors ${
                  active ? 'text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skillsFilterPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-ink rounded-full -z-0"
                  />
                )}
                <span className="relative z-10">{tab.name}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-subtle absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter technologies..."
            className="arch-input bg-white/90 pl-10 rounded-full"
          />
        </div>
      </div>

      {/* Interactive Skill -> Projects Proof Panel */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.section
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="rounded-[24px] bg-white/95 backdrop-blur-md border border-cobalt/25 shadow-[0_16px_42px_-20px_rgba(0,113,227,0.22)] p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cobalt/10 text-cobalt font-mono text-[11px] font-semibold">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    APPLIED IN {matchingProjects.length}{' '}
                    {matchingProjects.length === 1 ? 'PROJECT' : 'PROJECTS'}
                  </span>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {selectedSkill.name}
                  </h2>
                </div>
                {selectedSkill.description && (
                  <p className="text-xs sm:text-sm text-muted">{selectedSkill.description}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                aria-label="Close skill project links"
                className="w-8 h-8 rounded-full bg-structural hover:bg-[#EAEAEF] flex items-center justify-center text-ink shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {matchingProjects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {matchingProjects.map((proj) => {
                  const personal = isPersonalProject(proj);
                  return (
                    <Link
                      key={proj.id}
                      to={`/projects/${proj.slug}`}
                      className="group p-4 rounded-2xl bg-[#F4F7FB] hover:bg-white border border-black/[0.06] hover:border-cobalt/35 transition-all flex flex-col justify-between gap-2 shadow-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-semibold text-sm text-ink group-hover:text-cobalt truncate">
                            {proj.title}
                          </span>
                          {personal && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald text-[10px] font-semibold shrink-0">
                              <User className="w-2.5 h-2.5" /> Personal
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted line-clamp-1">{proj.subtitle}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cobalt">
                        Open Case Study <ArrowRight className="w-3 h-3" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted">
                No published projects tagged directly with {selectedSkill.name} yet.
              </p>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {loading ? (
        <p className="text-sm text-muted">Loading technical skills...</p>
      ) : visibleCategories.length === 0 ? (
        <div className="bento-tile p-10 text-center text-sm text-muted">
          No matching technologies found.
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted px-1">
            Tip: Click any technology pill to inspect which projects use it.
          </p>

          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            onMouseLeave={() => setHoveredCatId(null)}
          >
            {visibleCategories.map((category) => (
              <div
                key={category.id}
                onMouseEnter={() => setHoveredCatId(category.id)}
                className="relative p-1.5"
              >
                <AnimatePresence>
                  {hoveredCatId === category.id && (
                    <motion.span
                      layoutId="skillCategorySpotlight"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-[32px] bg-cobalt/[0.06] border border-cobalt/15 pointer-events-none"
                    />
                  )}
                </AnimatePresence>

                <section className="relative z-10 h-full bento-tile p-7 space-y-5">
                  <div className="pb-4 border-b border-black/[0.06] space-y-1">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-semibold text-ink">
                        {category.name}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4F7FB] text-[11px] font-mono text-muted border border-black/[0.05]">
                        {category.skills.length}
                      </span>
                    </div>
                    {category.description && (
                      <p className="text-sm text-muted leading-relaxed">{category.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => {
                      const usageCount = projects.filter((p) =>
                        projectMatchesSkill(p, skill.name)
                      ).length;
                      const isSelected = selectedSkill?.id === skill.id;

                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() =>
                            setSelectedSkill(isSelected ? null : skill)
                          }
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-left transition-all ${
                            isSelected
                              ? 'bg-cobalt text-white border-cobalt shadow-sm'
                              : 'bg-[#F8FAFC] hover:bg-white border-black/[0.07] hover:border-cobalt/45 text-ink shadow-[0_1px_3px_rgba(0,0,0,0.03)]'
                          }`}
                          title={skill.description || skill.name}
                        >
                          {skill.logoAsset?.url && (
                            <img
                              src={skill.logoAsset.url}
                              alt={skill.name}
                              className="w-4 h-4 object-contain"
                            />
                          )}
                          <span className="text-sm font-medium">{skill.name}</span>
                          {usageCount > 0 && (
                            <span
                              className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                                isSelected
                                  ? 'bg-white/20 text-white'
                                  : 'bg-cobalt/[0.08] text-cobalt'
                              }`}
                            >
                              {usageCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
