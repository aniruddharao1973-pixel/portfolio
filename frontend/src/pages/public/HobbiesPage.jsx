import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { hobbiesApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';

export function HobbiesPage() {
  const { isEditMode, previewDrafts } = useSite();
  const { getBlock, updateBlockState } = usePageContent('hobbies');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const eyebrow = getBlock('header', 'eyebrow', 'BEYOND WORK');
  const heading = getBlock('header', 'heading', 'Hobbies & Personal Interests');
  const subtitle = getBlock('header', 'subtitle', '');
  const emptyTitle = getBlock('header', 'empty_title', 'Hobbies & Interests Not Added Yet');
  const emptyDesc = getBlock('header', 'empty_description', '');

  useEffect(() => {
    setLoading(true);
    hobbiesApi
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
        <p className="text-sm text-muted">Loading hobbies...</p>
      ) : items.length === 0 ? (
        <div className="bento-tile p-12 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mx-auto text-cobalt shadow-sm">
            <Compass className="w-5 h-5" />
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((hobby) => (
            <article key={hobby.id} className="bento-tile overflow-hidden flex flex-col">
              {hobby.mediaAsset?.url && (
                <div className="aspect-video bg-white border-b border-black/[0.05] overflow-hidden">
                  <img
                    src={hobby.mediaAsset.url}
                    alt={hobby.mediaAsset.altText || hobby.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-7 space-y-2 flex-1">
                {hobby.category && <span className="eyebrow-label">{hobby.category}</span>}
                <h2 className="font-display text-lg font-semibold text-ink">{hobby.title}</h2>
                {hobby.description && (
                  <p className="text-sm text-muted leading-relaxed">{hobby.description}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
