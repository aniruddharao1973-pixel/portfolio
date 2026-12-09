import { useEffect, useState } from 'react';
import { GraduationCap, FileText } from 'lucide-react';
import { educationApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { TracingBeam } from '../../components/ui/TracingBeam.jsx';

export function EducationPage() {
  const { isEditMode, previewDrafts } = useSite();
  const { getBlock, updateBlockState } = usePageContent('education');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const eyebrow = getBlock('header', 'eyebrow', 'ACADEMIC BACKGROUND');
  const heading = getBlock('header', 'heading', 'Education & Foundation');
  const subtitle = getBlock('header', 'subtitle', '');
  const emptyTitle = getBlock('header', 'empty_title', 'Academic Records Ready to Publish');
  const emptyDesc = getBlock('header', 'empty_description', '');

  useEffect(() => {
    setLoading(true);
    educationApi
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
        <p className="text-sm text-muted">Loading education records...</p>
      ) : items.length === 0 ? (
        <div className="bento-tile p-12 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mx-auto text-cobalt shadow-sm">
            <GraduationCap className="w-5 h-5" />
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
            className="text-base text-muted"
            onUpdated={updateBlockState}
          />
        </div>
      ) : (
        <TracingBeam>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((edu) => {
            const achievements = Array.isArray(edu.academicAchievements)
              ? edu.academicAchievements
              : [];
            return (
              <article key={edu.id} className="bento-tile p-7 sm:p-8 space-y-4">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/[0.06]">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-ink">{edu.degree}</h2>
                    <p className="text-base font-medium text-cobalt mt-0.5">{edu.institution}</p>
                    {edu.specialization && (
                      <p className="text-sm text-muted mt-1">{edu.specialization}</p>
                    )}
                  </div>
                  <span className="font-mono text-xs px-3 py-1 bg-white border border-black/[0.06] rounded-full shrink-0 shadow-sm">
                    {edu.startYear} — {edu.isOngoing ? 'Ongoing' : edu.graduationYear || 'N/A'}
                  </span>
                </div>

                {edu.description && (
                  <p className="text-sm text-ink/90 leading-relaxed">{edu.description}</p>
                )}

                {achievements.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="eyebrow-label">Academic Achievements</h3>
                    <ul className="list-disc pl-4 space-y-1 text-sm text-muted">
                      {achievements.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {edu.documentAsset?.url && (
                  <div className="pt-3 border-t border-black/[0.06]">
                    <a
                      href={edu.documentAsset.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" /> View Supporting Document
                    </a>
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
