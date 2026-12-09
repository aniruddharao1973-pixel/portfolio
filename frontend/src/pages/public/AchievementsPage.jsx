import { useEffect, useState } from 'react';
import { Trophy, ExternalLink } from 'lucide-react';
import { achievementsApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';

export function AchievementsPage() {
  const { isEditMode, previewDrafts } = useSite();
  const { getBlock, updateBlockState } = usePageContent('achievements');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const eyebrow = getBlock('header', 'eyebrow', 'MILESTONES');
  const heading = getBlock('header', 'heading', 'Engineering Achievements & Impact');
  const subtitle = getBlock('header', 'subtitle', '');
  const emptyTitle = getBlock('header', 'empty_title', 'Verified Achievements Will Appear Here');
  const emptyDesc = getBlock('header', 'empty_description', '');

  useEffect(() => {
    setLoading(true);
    achievementsApi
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
        <p className="text-sm text-muted">Loading achievements...</p>
      ) : items.length === 0 ? (
        <div className="bento-tile p-12 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mx-auto text-cobalt shadow-sm">
            <Trophy className="w-5 h-5" />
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <article key={item.id} className="bento-tile p-7 sm:p-8 space-y-4">
              <div className="flex items-start justify-between gap-4 pb-3 border-b border-black/[0.06]">
                <div className="space-y-1">
                  <span className="eyebrow-label">{item.category || 'Milestone'}</span>
                  <h2 className="font-display text-xl font-semibold text-ink">{item.title}</h2>
                  {item.issuerOrContext && (
                    <p className="text-sm font-medium text-cobalt">{item.issuerOrContext}</p>
                  )}
                </div>
                {item.achievedDate && (
                  <span className="font-mono text-xs text-muted shrink-0">
                    {new Date(item.achievedDate).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                )}
              </div>

              {item.summary && <p className="text-sm text-ink/90 leading-relaxed">{item.summary}</p>}

              {item.measurableImpact && (
                <div className="p-4 bg-white border border-black/[0.05] rounded-[16px]">
                  <p className="eyebrow-label mb-1">Measurable Impact</p>
                  <p className="text-sm font-medium text-ink">{item.measurableImpact}</p>
                </div>
              )}

              {item.verificationUrl && (
                <a
                  href={item.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt hover:underline"
                >
                  Verification Reference <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
