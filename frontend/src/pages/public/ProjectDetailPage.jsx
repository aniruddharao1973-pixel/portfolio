import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import { projectsApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { EmbeddedDemoRenderer } from '../../components/projects/EmbeddedDemoRenderer.jsx';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { isEditMode, previewDrafts } = useSite();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageContent('projects', project ? `${project.title} — Project Case Study` : null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    projectsApi
      .getBySlug(slug, isEditMode || previewDrafts)
      .then((res) => setProject(res.data))
      .catch((err) => setError(err.message || 'Project not found'))
      .finally(() => setLoading(false));
  }, [slug, isEditMode, previewDrafts]);

  if (loading) {
    return (
      <div className="container-editorial py-16">
        <p className="font-mono text-sm text-muted">Loading project details...</p>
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

  return (
    <div className="container-editorial py-14 space-y-10">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-muted hover:text-cobalt"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
      </Link>

      <header className="space-y-4 pb-8 border-b border-hairline">
        <span className="eyebrow-label">{project.category || 'Engineering Case Study'}</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">{project.title}</h1>
        {project.subtitle && <p className="text-lg text-muted max-w-3xl">{project.subtitle}</p>}

        <div className="flex flex-wrap items-center gap-3 pt-2">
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
      </header>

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
        <section className="arch-card p-6 sm:p-8 space-y-3">
          <h2 className="eyebrow-label">Executive Summary</h2>
          <p className="text-base text-ink/90 leading-relaxed">{project.summary}</p>
          {techs.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-3 border-t border-hairline">
              {techs.map((t) => (
                <span key={t} className="px-2.5 py-1 text-xs font-mono bg-structural rounded-[3px]">
                  {t}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      <EmbeddedDemoRenderer demoType={project.demoType} demoConfig={project.demoConfig} />

      {project.caseStudy && (
        <section className="arch-card p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-semibold text-ink pb-3 border-b border-hairline">
            Case Study
          </h2>
          <div className="prose-editorial" dangerouslySetInnerHTML={{ __html: project.caseStudy }} />
        </section>
      )}

      {project.architectureNotes && (
        <section className="arch-card p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-semibold text-ink pb-3 border-b border-hairline">
            System Architecture
          </h2>
          <div
            className="prose-editorial"
            dangerouslySetInnerHTML={{ __html: project.architectureNotes }}
          />
        </section>
      )}

      {project.technicalDocs && (
        <section className="arch-card p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-semibold text-ink pb-3 border-b border-hairline">
            Technical Documentation
          </h2>
          <div
            className="prose-editorial"
            dangerouslySetInnerHTML={{ __html: project.technicalDocs }}
          />
        </section>
      )}
    </div>
  );
}
