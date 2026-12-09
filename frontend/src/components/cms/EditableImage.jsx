import { useState } from 'react';
import { Image as ImageIcon, Pencil, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { MediaPickerModal } from './MediaPickerModal.jsx';

export function EditableImage({
  asset,
  fallbackNode = null,
  category = 'GENERAL',
  className = '',
  imgClassName = 'w-full h-full object-cover',
  onSelectAsset,
  onClearAsset,
  label = 'Image',
}) {
  const { isEditMode } = useSite();
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className={`relative group ${className}`}>
      {asset?.url ? (
        <figure className="w-full h-full">
          <img
            src={asset.url}
            alt={asset.altText || asset.originalName || label}
            className={imgClassName}
            loading="lazy"
          />
          {asset.caption && (
            <figcaption className="mt-2.5 text-xs text-muted text-center">{asset.caption}</figcaption>
          )}
        </figure>
      ) : fallbackNode ? (
        fallbackNode
      ) : (
        <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center bg-structural border border-dashed border-black/15 rounded-[24px] text-muted p-6 text-center">
          <ImageIcon className="w-7 h-7 mb-2 opacity-60" />
          <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
          {isEditMode && <span className="text-xs mt-1">Click Replace to upload or select</span>}
        </div>
      )}

      {isEditMode && (
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-cobalt text-white text-xs font-medium rounded-full shadow-md hover:bg-cobaltHover"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{asset?.url ? `Replace ${label}` : `Upload ${label}`}</span>
          </button>
          {asset?.url && onClearAsset && (
            <button
              type="button"
              onClick={onClearAsset}
              className="p-1.5 bg-obsidian/85 text-white rounded-full hover:bg-crimson"
              title={`Remove ${label}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        category={category}
        title={`Select or Upload ${label}`}
        onSelect={(selected) => onSelectAsset?.(selected)}
      />
    </div>
  );
}
