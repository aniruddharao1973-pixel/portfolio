import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderGit2, ArrowRight } from 'lucide-react';
import { projectsApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { TiltCard3D } from '../../components/ui/TiltCard3D.jsx';
import { GooeyLoader } from '../../components/ui/GooeyLoader.jsx';

export function ProjectsPage() {
  const { isEditMode, previewDrafts } = useSite();
  const { getBlock, updateBlockState } = usePageContent('projects');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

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
      .then((res) => setProjects(res.data || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [isEditMode, previewDrafts]);

  return (
    <div className="container-editorial py-16 space-y-14">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const techs = Array.isArray(project.technologies) ? project.technologies : [];
            return (
              <TiltCard3D key={project.id} className="group">
                <Link
                  to={`/projects/${project.slug}`}
                  className="bento-tile overflow-hidden flex flex-col h-full"
                >
                {project.coverImage?.url && (
                  <div className="aspect-video bg-white border-b border-black/[0.05] overflow-hidden">
                    <img
                      src={project.coverImage.url}
                      alt={project.coverImage.altText || project.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="eyebrow-label">{project.category || 'Engineering'}</span>
                      {project.status === 'DRAFT' && (
                        <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase bg-amber-100 text-ochre rounded-full">
                          Draft
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-ink group-hover:text-cobalt transition-colors">
                      {project.title}
                    </h2>
                    {project.subtitle && (
                      <p className="text-sm text-muted line-clamp-2">{project.subtitle}</p>
                    )}
                  </div>

                  <div className="space-y-4 pt-3 border-t border-black/[0.06]">
                    {techs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {techs.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-0.5 text-[11px] font-medium bg-white rounded-full border border-black/[0.05]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt">
                      Explore Case Study <ArrowRight className="w-3.5 h-3.5" />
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
  );
}
