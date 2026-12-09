import { useEffect, useState } from 'react';
import { Briefcase, MapPin, Calendar } from 'lucide-react';
import { experienceApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { TracingBeam } from '../../components/ui/TracingBeam.jsx';

function formatPeriod(startDate, endDate, isCurrent) {
  const fmt = (d) =>
    d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
  return `${fmt(startDate)} — ${isCurrent ? 'Present' : fmt(endDate) || 'N/A'}`;
}

export function ExperiencePage() {
  const { previewDrafts, isEditMode } = useSite();
  const { getBlock, updateBlockState } = usePageContent('experience');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const eyebrow = getBlock('header', 'eyebrow', 'CAREER TIMELINE');
  const heading = getBlock('header', 'heading', 'Professional Experience');
  const subtitle = getBlock('header', 'subtitle', '');
  const emptyTitle = getBlock('header', 'empty_title', 'Experience Timeline Ready');
  const emptyDesc = getBlock('header', 'empty_description', '');

  useEffect(() => {
    setLoading(true);
    experienceApi
      .list(isEditMode || previewDrafts)
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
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
        <p className="text-sm text-muted">Loading experience timeline...</p>
      ) : items.length === 0 ? (
        <div className="bento-tile p-12 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mx-auto text-cobalt shadow-sm">
            <Briefcase className="w-5 h-5" />
          </div>
          <EditableBlock
            block={emptyTitle.block}
            value={emptyTitle.value}
            as="h2"
            className="font-display text-2xl font-semibold text-ink"
            onUpdated={updateBlockState}
          />
          <EditableBlock
            block={emptyDesc.block}
            value={emptyDesc.value}
            as="p"
            multiline
            className="text-base text-muted leading-relaxed"
            onUpdated={updateBlockState}
          />
        </div>
      ) : (
        <TracingBeam>
          <div className="space-y-6">
            {items.map((exp) => {
            const responsibilities = Array.isArray(exp.responsibilities) ? exp.responsibilities : [];
            const contributions = Array.isArray(exp.keyContributions) ? exp.keyContributions : [];
            const achievements = Array.isArray(exp.achievements) ? exp.achievements : [];
            const technologies = Array.isArray(exp.technologies) ? exp.technologies : [];

            return (
              <article key={exp.id} className="arch-card p-7 sm:p-9 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-black/[0.06]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-2xl font-semibold text-ink">
                        {exp.designation}
                      </h2>
                      {exp.status === 'DRAFT' && (
                        <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase bg-amber-100 text-ochre rounded-full">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="text-base font-medium text-cobalt">{exp.companyName}</p>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-structural font-medium text-ink">
                      <Calendar className="w-3.5 h-3.5 text-cobalt" />
                      {formatPeriod(exp.startDate, exp.endDate, exp.isCurrent)}
                    </span>
                    {(exp.location || exp.employmentType) && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {[exp.employmentType, exp.location].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </div>
                </div>

                {exp.roleDescription && (
                  <p className="text-base text-ink/90 leading-relaxed">{exp.roleDescription}</p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {responsibilities.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="eyebrow-label">Responsibilities</h3>
                      <ul className="space-y-1.5 text-sm text-muted list-disc pl-4">
                        {responsibilities.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {contributions.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="eyebrow-label">Key Contributions</h3>
                      <ul className="space-y-1.5 text-sm text-muted list-disc pl-4">
                        {contributions.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {achievements.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h3 className="eyebrow-label">Verified Achievements</h3>
                    <ul className="space-y-1.5 text-sm text-ink list-disc pl-4">
                      {achievements.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-black/[0.06]">
                    {technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 text-xs font-medium bg-structural text-ink rounded-full"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
          </div>
        </TracingBeam>
      )}
    </div>
  );
}
