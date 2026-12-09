import { useEffect, useMemo, useState } from 'react';
import { Award, ExternalLink, FileText } from 'lucide-react';
import { certificationsApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';

export function CertificationsPage() {
  const { isEditMode, previewDrafts } = useSite();
  const { getBlock, updateBlockState } = usePageContent('certifications');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const eyebrow = getBlock('header', 'eyebrow', 'CREDENTIALS');
  const heading = getBlock('header', 'heading', 'Certifications & Learning');
  const subtitle = getBlock('header', 'subtitle', '');
  const emptyTitle = getBlock('header', 'empty_title', 'No Certifications Published Yet');
  const emptyDesc = getBlock('header', 'empty_description', '');

  useEffect(() => {
    setLoading(true);
    certificationsApi
      .list(isEditMode || previewDrafts)
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [isEditMode, previewDrafts]);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'ALL') return items;
    return items.filter((i) => i.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div className="container-editorial py-16 space-y-12">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors ${
                selectedCategory === cat
                  ? 'bg-ink text-white'
                  : 'bg-structural text-muted hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading certifications...</p>
      ) : filtered.length === 0 ? (
        <div className="bento-tile p-12 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mx-auto text-cobalt shadow-sm">
            <Award className="w-5 h-5" />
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
          {filtered.map((cert) => {
            const isPdf = cert.mediaAsset?.mimeType === 'application/pdf';
            return (
              <article key={cert.id} className="bento-tile overflow-hidden flex flex-col">
                {cert.mediaAsset?.url && !isPdf && (
                  <div className="aspect-video bg-white border-b border-black/[0.05] overflow-hidden">
                    <img
                      src={cert.mediaAsset.url}
                      alt={cert.mediaAsset.altText || cert.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="eyebrow-label">{cert.category || 'Credential'}</span>
                      {cert.completionDate && (
                        <span className="font-mono text-[11px] text-muted">
                          {new Date(cert.completionDate).toLocaleDateString('en-US', {
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-semibold text-ink">{cert.name}</h2>
                    <p className="text-sm font-medium text-cobalt">{cert.issuingOrganization}</p>
                    {cert.credentialId && (
                      <p className="font-mono text-xs text-muted">ID: {cert.credentialId}</p>
                    )}
                    {cert.courseDetails && (
                      <p className="text-sm text-muted leading-relaxed pt-1">{cert.courseDetails}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-black/[0.06] text-xs font-medium">
                    {cert.verificationUrl && (
                      <a
                        href={cert.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-cobalt hover:underline"
                      >
                        Verify Credential <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {cert.mediaAsset?.url && isPdf && (
                      <a
                        href={cert.mediaAsset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-ink hover:text-cobalt"
                      >
                        <FileText className="w-3.5 h-3.5" /> View PDF
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
