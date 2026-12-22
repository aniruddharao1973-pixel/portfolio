import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Github, User, Layers } from 'lucide-react';
import { projectsApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { EmbeddedDemoRenderer } from '../../components/projects/EmbeddedDemoRenderer.jsx';
import { GooeyLoader } from '../../components/ui/GooeyLoader.jsx';
import { getProjectVisual, isPersonalProject } from '../../utils/projectVisuals.js';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { isEditMode, previewDrafts } = useSite();
  const [project, setProject] = useState(null);
  const [allProjects, setAllProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageContent('projects', project ? `${project.title} — Project Case Study` : null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      projectsApi.getBySlug(slug, isEditMode || previewDrafts),
      projectsApi.list(isEditMode || previewDrafts ? { includeDrafts: 'true' } : {}).catch(() => ({ data: [] })),
    ])
      .then(([detailRes, listRes]) => {
        setProject(detailRes.data);
        setAllProjects(listRes.data || []);
      })
      .catch((err) => setError(err.message || 'Project not found'))
      .finally(() => setLoading(false));
  }, [slug, isEditMode, previewDrafts]);

  const { prevProject, nextProject } = useMemo(() => {
    if (!project || allProjects.length < 2) {
      return { prevProject: null, nextProject: null };
    }
    const idx = allProjects.findIndex((p) => p.slug === project.slug);
    if (idx === -1) return { prevProject: null, nextProject: null };
    return {
      prevProject: idx > 0 ? allProjects[idx - 1] : null,
      nextProject: idx < allProjects.length - 1 ? allProjects[idx + 1] : null,
    };
  }, [project, allProjects]);

  if (loading) {
    return (
      <div className="container-editorial py-20 flex items-center justify-center">
        <GooeyLoader size="sm" label="Loading project case study..." />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container-editorial py-16 space-y-4">
        <p className="text-crimson font-medium">{error || 'Project not found'}</p>
        <Link to="/projects" className="arch-btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </Link>
      </div>
    );
  }

  const techs = Array.isArray(project.technologies) ? project.technologies : [];
  const personal = isPersonalProject(project);
  const visual = getProjectVisual(project);
  const DomainIcon = visual.icon;

  const jumpSections = [
    project.summary ? { id: 'summary', label: 'Summary' } : null,
    project.caseStudy ? { id: 'case-study', label: 'Case Study' } : null,
    project.architectureNotes ? { id: 'architecture', label: 'System Architecture' } : null,
    project.technicalDocs ? { id: 'technical-docs', label: 'Technical Docs' } : null,
  ].filter(Boolean);

  return (
    <div className="container-editorial py-12 sm:py-16 space-y-8 sm:space-y-10">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 border border-black/[0.06] text-xs font-medium text-muted hover:text-cobalt shadow-sm transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
      </Link>

      {/* Frosted Tinted Hero Card */}
      <header
        className="relative overflow-hidden rounded-[28px] bg-white/85 backdrop-blur-md border border-white/90 shadow-[0_18px_48px_-24px_rgba(15,23,42,0.18)] p-6 sm:p-10 space-y-5"
        style={{ background: visual.bannerStyle }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{
            background: `linear-gradient(90deg, ${visual.accent}, ${visual.accent}44)`,
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`w-10 h-10 rounded-2xl border bg-white/90 flex items-center justify-center shadow-sm ${visual.badgeClass}`}
            >
              <DomainIcon className="w-5 h-5" />
            </span>

            {personal ? (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald border border-emerald/25">
                <User className="w-3.5 h-3.5" />
                Personal Project
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-white/90 text-cobalt border border-black/[0.06]">
                <Layers className="w-3.5 h-3.5" />
                {project.category || 'Engineering Case Study'}
              </span>
            )}
          </div>

          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
            {visual.domainLabel}
          </span>
        </div>

        <div className="space-y-2.5">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink tracking-[-0.035em] leading-[1.1]">
            {project.title}
          </h1>
          {project.subtitle && (
            <p className="text-base sm:text-xl text-ink/75 max-w-3xl leading-relaxed">
              {project.subtitle}
            </p>
          )}
        </div>

        {(project.repositoryUrl || project.liveUrl) && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {project.repositoryUrl && (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="arch-btn-secondary text-xs"
              >
                <Github className="w-4 h-4" /> Source Repository
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="arch-btn-primary text-xs"
              >
                <ExternalLink className="w-4 h-4" /> Live Reference
              </a>
            )}
          </div>
        )}
      </header>

      {/* Sticky Quick-Jump Section Bar */}
      {jumpSections.length > 1 && (
        <nav
          aria-label="Case study sections"
          className="sticky top-[68px] z-30 flex items-center gap-1.5 p-1.5 rounded-full bg-white/85 backdrop-blur-xl border border-black/[0.07] shadow-sm w-fit max-w-full overflow-x-auto no-scrollbar"
        >
          {jumpSections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-muted hover:text-ink hover:bg-structural whitespace-nowrap transition-colors"
            >
              {sec.label}
            </a>
          ))}
        </nav>
      )}

      {project.coverImage?.url && (
        <div className="arch-card overflow-hidden">
          <img
            src={project.coverImage.url}
            alt={project.coverImage.altText || project.title}
            className="w-full max-h-[480px] object-cover"
          />
        </div>
      )}

      {project.summary && (
        <section id="summary" className="scroll-mt-32 arch-card p-6 sm:p-9 space-y-4">
          <h2 className="eyebrow-label">Executive Summary &amp; Verified Stack</h2>
          <p className="text-base text-ink/90 leading-relaxed">{project.summary}</p>
          {techs.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-4 border-t border-black/[0.06]">
              {techs.map((t) => (
                <Link
                  key={t}
                  to={`/projects?tech=${encodeURIComponent(t)}`}
                  className="px-3 py-1 text-xs font-medium bg-[#F4F7FB] hover:bg-cobalt hover:text-white text-ink rounded-full border border-slate-200/80 transition-colors"
                  title={`Filter projects using ${t}`}
                >
                  {t}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <EmbeddedDemoRenderer demoType={project.demoType} demoConfig={project.demoConfig} />

      {project.caseStudy && (
        <section id="case-study" className="scroll-mt-32 arch-card p-6 sm:p-9 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink pb-3 border-b border-black/[0.06]">
            Case Study
          </h2>
          <div className="prose-editorial" dangerouslySetInnerHTML={{ __html: project.caseStudy }} />
        </section>
      )}

      {project.architectureNotes && (
        <section id="architecture" className="scroll-mt-32 arch-card p-6 sm:p-9 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink pb-3 border-b border-black/[0.06]">
            System Architecture
          </h2>
          <div
            className="prose-editorial"
            dangerouslySetInnerHTML={{ __html: project.architectureNotes }}
          />
        </section>
      )}

      {project.technicalDocs && (
        <section id="technical-docs" className="scroll-mt-32 arch-card p-6 sm:p-9 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink pb-3 border-b border-black/[0.06]">
            Technical Documentation
          </h2>
          <div
            className="prose-editorial"
            dangerouslySetInnerHTML={{ __html: project.technicalDocs }}
          />
        </section>
      )}

      {/* Previous / Next Project Navigation */}
      {(prevProject || nextProject) && (
        <nav
          aria-label="Adjacent projects"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-black/[0.08]"
        >
          {prevProject ? (
            <Link
              to={`/projects/${prevProject.slug}`}
              className="bento-tile p-5 sm:p-6 flex items-center justify-between gap-4 group"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted flex items-center gap-1">
                  <ArrowLeft className="w-3 h-3" /> Previous Project
                </p>
                <p className="font-display font-semibold text-base text-ink group-hover:text-cobalt truncate">
                  {prevProject.title}
                </p>
                <p className="text-xs text-muted truncate">{prevProject.category}</p>
              </div>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextProject && (
            <Link
              to={`/projects/${nextProject.slug}`}
              className="bento-tile p-5 sm:p-6 flex items-center justify-between gap-4 sm:text-right sm:justify-end group"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted inline-flex items-center gap-1 sm:justify-end">
                  Next Project <ArrowRight className="w-3 h-3" />
                </p>
                <p className="font-display font-semibold text-base text-ink group-hover:text-cobalt truncate">
                  {nextProject.title}
                </p>
                <p className="text-xs text-muted truncate">{nextProject.category}</p>
              </div>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
