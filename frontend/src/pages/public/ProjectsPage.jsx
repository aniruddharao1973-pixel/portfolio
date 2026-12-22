import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderGit2, ArrowRight, User, Layers, X, Sparkles } from 'lucide-react';
import { projectsApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { TiltCard3D } from '../../components/ui/TiltCard3D.jsx';
import { GooeyLoader } from '../../components/ui/GooeyLoader.jsx';
import {
  getProjectVisual,
  isPersonalProject,
  projectMatchesSkill,
} from '../../utils/projectVisuals.js';

export function ProjectsPage() {
  const { isEditMode, previewDrafts } = useSite();
  const { getBlock, updateBlockState } = usePageContent('projects');
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');

  const techFilter = (searchParams.get('tech') || '').trim();

  const eyebrow = getBlock('header', 'eyebrow', 'SELECTED WORK');
  const heading = getBlock('header', 'heading', 'Engineering Projects & Case Studies');
  const subtitle = getBlock('header', 'subtitle', '');

  const emptyBadge = getBlock('empty_state', 'empty_badge', 'CURATION IN PROGRESS');
  const emptyHeading = getBlock('empty_state', 'empty_heading', 'Project Case Studies Are Being Curated');
  const emptyDesc = getBlock('empty_state', 'empty_description', '');
  const emptyCta = getBlock('empty_state', 'empty_cta', 'Explore Technical Stack');

  useEffect(() => {
    setLoading(true);
    projectsApi
      .list(isEditMode || previewDrafts ? { includeDrafts: 'true' } : {})
      .then((res) => {
        const list = (res.data || []).filter((p) => p.slug !== 'portofolio');
        setProjects(list);
      })
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [isEditMode, previewDrafts]);

  const filterTabs = useMemo(() => {
    const categories = [];
    const seen = new Set();
    for (const proj of projects) {
      const cat = (proj.category || 'Engineering').trim();
      if (!seen.has(cat)) {
        seen.add(cat);
        categories.push(cat);
      }
    }
    return [
      { key: 'ALL', label: `All Projects (${projects.length})` },
      ...categories.map((cat) => ({
        key: cat,
        label: cat,
      })),
    ];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((proj) => {
      const catMatch =
        activeFilter === 'ALL' ||
        (proj.category || 'Engineering').trim() === activeFilter;
      const techMatch = !techFilter || projectMatchesSkill(proj, techFilter);
      return catMatch && techMatch;
    });
  }, [projects, activeFilter, techFilter]);

  const clearTechFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('tech');
    setSearchParams(next);
  };

  return (
    <div className="container-editorial py-16 space-y-12">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      {loading ? (
        <div className="py-16 flex items-center justify-center">
          <GooeyLoader size="sm" label="Loading projects..." />
        </div>
      ) : projects.length === 0 ? (
        <div className="bento-tile p-12 sm:p-16 max-w-3xl mx-auto text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-white border border-black/[0.06] shadow-sm flex items-center justify-center mx-auto text-cobalt">
            <FolderGit2 className="w-6 h-6" />
          </div>

          <EditableBlock
            block={emptyBadge.block}
            value={emptyBadge.value}
            as="span"
            className="inline-block px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-white border border-black/[0.06] rounded-full text-muted"
            onUpdated={updateBlockState}
          />

          <EditableBlock
            block={emptyHeading.block}
            value={emptyHeading.value}
            as="h2"
            className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight"
            onUpdated={updateBlockState}
          />

          <EditableBlock
            block={emptyDesc.block}
            value={emptyDesc.value}
            as="p"
            multiline
            className="text-base text-muted leading-relaxed max-w-xl mx-auto"
            onUpdated={updateBlockState}
          />

          <div className="pt-2">
            <Link to="/skills" className="arch-btn-primary">
              <EditableBlock
                block={emptyCta.block}
                value={emptyCta.value}
                as="span"
                onUpdated={updateBlockState}
              />
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {filterTabs.length > 2 && (
              <div className="flex flex-wrap gap-1.5 p-1.5 bg-white/80 backdrop-blur-sm border border-black/[0.06] rounded-2xl sm:rounded-full w-full sm:w-fit max-w-full shadow-sm">
                {filterTabs.map((tab) => {
                  const active = activeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveFilter(tab.key)}
                      className={`relative px-4 py-1.5 text-xs font-medium rounded-full transition-colors ${
                        active ? 'text-white' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="projectsFilterPill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 bg-ink rounded-full -z-0"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {techFilter && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cobalt/10 border border-cobalt/25 text-xs font-medium text-cobalt w-fit">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tech: {techFilter}</span>
                <button
                  type="button"
                  onClick={clearTechFilter}
                  aria-label="Clear technology filter"
                  className="p-0.5 rounded-full hover:bg-cobalt/15 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="bento-tile p-10 text-center space-y-3">
              <p className="text-sm text-muted">
                No projects match the selected category and technology filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('ALL');
                  clearTechFilter();
                }}
                className="arch-btn-secondary text-xs"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => {
                const techs = Array.isArray(project.technologies) ? project.technologies : [];
                const personal = isPersonalProject(project);
                const visual = getProjectVisual(project);
                const DomainIcon = visual.icon;
                const visibleTechs = techs.slice(0, 5);
                const remainingCount = Math.max(0, techs.length - visibleTechs.length);

                return (
                  <TiltCard3D key={project.id} className="group h-full">
                    <Link
                      to={`/projects/${project.slug}`}
                      className="bento-tile overflow-hidden flex flex-col h-full"
                    >
                      {project.coverImage?.url ? (
                        <div className="aspect-video bg-white border-b border-black/[0.05] overflow-hidden">
                          <img
                            src={project.coverImage.url}
                            alt={project.coverImage.altText || project.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        </div>
                      ) : (
                        /* Color-Coded Visual Domain Banner (when no cover screenshot is set) */
                        <div
                          className="relative px-6 py-5 border-b border-black/[0.05] flex items-center justify-between gap-3 overflow-hidden"
                          style={{ background: visual.bannerStyle }}
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-45"
                            style={{
                              backgroundImage:
                                'radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px)',
                              backgroundSize: '16px 16px',
                            }}
                          />
                          <div className="relative z-10 flex items-center gap-3 min-w-0">
                            <span
                              className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm bg-white/90 ${visual.badgeClass}`}
                            >
                              <DomainIcon className="w-5 h-5" />
                            </span>
                            <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink/70 truncate">
                              {visual.domainLabel}
                            </span>
                          </div>
                          <span
                            className="relative z-10 w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: visual.accent }}
                          />
                        </div>
                      )}

                      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {personal ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald border border-emerald/25">
                                <User className="w-3 h-3" />
                                Personal Project
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#F4F7FB] text-cobalt border border-black/[0.06]">
                                <Layers className="w-3 h-3" />
                                {project.category || 'Engineering'}
                              </span>
                            )}

                            {project.status === 'DRAFT' && (
                              <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase bg-amber-100 text-ochre rounded-full">
                                Draft
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <h2 className="font-display text-xl font-semibold text-ink group-hover:text-cobalt transition-colors leading-snug">
                              {project.title}
                            </h2>
                            {project.subtitle && (
                              <p className="text-sm font-medium text-ink/75 line-clamp-2">
                                {project.subtitle}
                              </p>
                            )}
                          </div>

                          {project.summary && (
                            <p className="text-sm text-muted leading-relaxed line-clamp-3">
                              {project.summary}
                            </p>
                          )}
                        </div>

                        <div className="space-y-4 pt-4 border-t border-black/[0.06]">
                          {visibleTechs.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {visibleTechs.map((t) => (
                                <span
                                  key={t}
                                  className="px-2.5 py-0.5 text-[11px] font-medium bg-[#F4F7FB] rounded-full border border-slate-200/75 text-ink/90"
                                >
                                  {t}
                                </span>
                              ))}
                              {remainingCount > 0 && (
                                <span className="px-2.5 py-0.5 text-[11px] font-mono bg-structural rounded-full border border-black/[0.05] text-muted">
                                  +{remainingCount} more
                                </span>
                              )}
                            </div>
                          )}
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt">
                            Explore Case Study
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </TiltCard3D>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
