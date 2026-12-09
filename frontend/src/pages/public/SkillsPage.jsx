import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { skillsApi } from '../../services/api.js';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';

export function SkillsPage() {
  const { getBlock, updateBlockState } = usePageContent('skills');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSlug, setActiveSlug] = useState('ALL');
  const [query, setQuery] = useState('');
  const [hoveredCatId, setHoveredCatId] = useState(null);

  const eyebrow = getBlock('header', 'eyebrow', 'TECHNICAL MATRIX');
  const heading = getBlock('header', 'heading', 'Technologies & Engineering Stack');
  const subtitle = getBlock('header', 'subtitle', '');

  useEffect(() => {
    skillsApi
      .list(false)
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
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

  return (
    <div className="container-editorial py-16 space-y-12">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-structural rounded-full w-fit max-w-full">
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
            className="arch-input pl-10 rounded-full"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading technical skills...</p>
      ) : visibleCategories.length === 0 ? (
        <div className="bento-tile p-10 text-center text-sm text-muted">
          No matching technologies found.
        </div>
      ) : (
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          onMouseLeave={() => setHoveredCatId(null)}
        >
          {visibleCategories.map((category) => (
            <div
              key={category.id}
              onMouseEnter={() => setHoveredCatId(category.id)}
              className="relative p-2"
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
                    <h2 className="font-display text-xl font-semibold text-ink">{category.name}</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[11px] font-mono text-muted border border-black/[0.05]">
                      {category.skills.length}
                    </span>
                  </div>
                  {category.description && (
                    <p className="text-sm text-muted leading-relaxed">{category.description}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {category.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-black/[0.06] rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:border-cobalt/40 transition-colors"
                      title={skill.description || skill.name}
                    >
                      {skill.logoAsset?.url && (
                        <img
                          src={skill.logoAsset.url}
                          alt={skill.name}
                          className="w-4 h-4 object-contain"
                        />
                      )}
                      <span className="text-sm font-medium text-ink">{skill.name}</span>
                      {skill.experienceLevel && (
                        <span className="font-mono text-[10px] text-cobalt border-l border-black/10 pl-2">
                          {skill.experienceLevel}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
