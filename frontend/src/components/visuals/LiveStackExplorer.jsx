import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Database, Layers, Search } from 'lucide-react';
import { skillsApi } from '../../services/api.js';

export function LiveStackExplorer() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    skillsApi
      .list(false)
      .then((res) => {
        const list = (res.data || []).filter((c) => (c.skills || []).length > 0);
        setCategories(list);
      })
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const totalSkills = useMemo(
    () => categories.reduce((sum, c) => sum + (c.skills?.length || 0), 0),
    [categories]
  );

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === selectedSlug) || null,
    [categories, selectedSlug]
  );

  const displayedSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    const source = activeCategory
      ? (activeCategory.skills || []).map((s) => ({ ...s, categoryName: activeCategory.name }))
      : categories.flatMap((c) =>
          (c.skills || []).map((s) => ({ ...s, categoryName: c.name }))
        );

    if (!q) return source;
    return source.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.categoryName || '').toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q)
    );
  }, [categories, activeCategory, search]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[430px] sm:min-h-[480px] bg-white">
      {/* Left Live Category Sidebar */}
      <div className="lg:col-span-4 bg-[#FAFAFC] border-b lg:border-b-0 lg:border-r border-black/[0.06] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              PostgreSQL Categories
            </span>
            <span className="font-mono text-[10px] text-cobalt font-semibold">
              {totalSkills} tools
            </span>
          </div>

          {/* Horizontal pill strip on mobile/tablet, vertical sidebar on desktop */}
          <div className="flex lg:flex-col gap-1.5 lg:gap-1 overflow-x-auto lg:overflow-x-visible lg:max-h-[310px] lg:overflow-y-auto no-scrollbar pb-1 lg:pb-0 lg:pr-1">
            <button
              type="button"
              onClick={() => setSelectedSlug('ALL')}
              className={`shrink-0 lg:w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-full lg:rounded-[12px] text-xs font-medium whitespace-nowrap transition-all ${
                selectedSlug === 'ALL'
                  ? 'bg-cobalt text-white shadow-sm'
                  : 'bg-white lg:bg-transparent border border-black/[0.06] lg:border-0 text-ink hover:bg-black/[0.04]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>All Stack</span>
              </span>
              <span
                className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                  selectedSlug === 'ALL' ? 'bg-white/20 text-white' : 'bg-structural text-muted'
                }`}
              >
                {totalSkills}
              </span>
            </button>

            {categories.map((cat) => {
              const isSelected = selectedSlug === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className={`shrink-0 lg:w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-full lg:rounded-[12px] text-xs font-medium whitespace-nowrap lg:whitespace-normal transition-all text-left ${
                    isSelected
                      ? 'bg-ink text-white shadow-sm'
                      : 'bg-white lg:bg-transparent border border-black/[0.06] lg:border-0 text-muted hover:text-ink hover:bg-black/[0.04]'
                  }`}
                >
                  <span className="lg:truncate lg:pr-2">{cat.name}</span>
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-structural lg:bg-white border border-black/[0.06] text-muted'
                    }`}
                  >
                    {cat.skills.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-mono text-muted">
            <Database className="w-3.5 h-3.5 text-emerald" />
            Live DB Sync
          </span>
          <Link
            to="/skills"
            className="inline-flex items-center gap-1 font-semibold text-cobalt hover:underline"
          >
            <span>Full Matrix</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Right Interactive Tech Grid */}
      <div
        className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5"
        style={{
          backgroundImage: 'radial-gradient(rgba(29, 29, 31, 0.08) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-semibold text-ink tracking-tight">
                {activeCategory ? activeCategory.name : 'Complete Verified Stack'}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {activeCategory?.description ||
                  'All verified languages, frameworks, databases, ETL platforms, AI tools, and cloud technologies.'}
              </p>
            </div>

            <div className="relative w-full sm:w-52 shrink-0">
              <Search className="w-3.5 h-3.5 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tools..."
                className="w-full bg-white border border-black/[0.08] rounded-full pl-9 pr-3.5 py-1.5 text-xs text-ink placeholder:text-subtle focus:outline-none focus:border-cobalt"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-12 rounded-[14px] bg-structural animate-pulse" />
              ))}
            </div>
          ) : displayedSkills.length === 0 ? (
            <div className="p-8 text-center rounded-[18px] bg-structural/70 text-xs text-muted">
              No matching technologies found.
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${selectedSlug}-${search}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex flex-wrap gap-2.5 max-h-[290px] overflow-y-auto pr-1 pt-1"
              >
                {displayedSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white border border-black/[0.07] rounded-[16px] shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:border-cobalt/40 transition-colors"
                  >
                    {skill.logoAsset?.url ? (
                      <img
                        src={skill.logoAsset.url}
                        alt={skill.name}
                        className="w-4 h-4 object-contain"
                      />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-cobalt/75 shrink-0" />
                    )}
                    <div className="leading-tight">
                      <p className="text-xs font-semibold text-ink">{skill.name}</p>
                      {!activeCategory && (
                        <p className="text-[10px] text-subtle">{skill.categoryName}</p>
                      )}
                    </div>
                    {skill.experienceLevel && (
                      <span className="font-mono text-[10px] text-cobalt bg-blue-50 px-2 py-0.5 rounded-full">
                        {skill.experienceLevel}
                      </span>
                    )}
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <div className="pt-3 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted">
          <span>Showing {displayedSkills.length} of {totalSkills} verified skills</span>
          <span>Managed dynamically via /admin/skills</span>
        </div>
      </div>
    </div>
  );
}
