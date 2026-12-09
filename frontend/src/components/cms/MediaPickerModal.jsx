import { useEffect, useState } from 'react';
import { Upload, X, Check, Image as ImageIcon, FileText } from 'lucide-react';
import { mediaApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  category = 'GENERAL',
  accept = 'image/*',
  title = 'Select or Upload Media',
}) {
  const toast = useToast();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [search, setSearch] = useState('');

  const loadAssets = async () => {
    setLoading(true);
    try {
      const res = await mediaApi.list(search ? { search } : {});
      setAssets(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load media library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAssets();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await mediaApi.upload(file, {
        category,
        altText: altText.trim() || file.name,
        caption: caption.trim(),
      });
      toast.success('File uploaded to Media Library');
      setAltText('');
      setCaption('');
      onSelect(res.data);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const filteredAssets = assets.filter((asset) => {
    if (accept === 'image/*' && !asset.mimeType.startsWith('image/')) return false;
    if (accept === 'application/pdf' && asset.mimeType !== 'application/pdf') return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        asset.originalName.toLowerCase().includes(q) ||
        (asset.altText || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-[90] bg-obsidian/70 flex items-center justify-center p-4">
      <div className="bg-surface border border-hairline rounded-[4px] max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-hairline">
          <h3 className="font-display font-semibold text-base text-ink">{title}</h3>
          <button type="button" onClick={onClose} className="text-muted hover:text-ink">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 border-b border-hairline bg-structural/50 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Alt text description (for accessibility)"
              className="arch-input"
            />
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Optional image caption"
              className="arch-input"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-obsidian text-white text-sm font-medium rounded-[4px] cursor-pointer hover:bg-cobalt transition-colors">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload New File'}</span>
            <input
              type="file"
              accept={accept}
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        <div className="px-5 py-3 border-b border-hairline flex items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter existing media..."
            className="arch-input max-w-xs"
          />
          <span className="text-xs font-mono text-muted ml-auto">
            {filteredAssets.length} item(s)
          </span>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {loading ? (
            <p className="text-sm text-muted">Loading media library...</p>
          ) : filteredAssets.length === 0 ? (
            <div className="text-center py-10 text-sm text-muted border border-dashed border-hairline rounded-[4px]">
              No matching assets in Media Library yet. Upload one above.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredAssets.map((asset) => {
                const isImage = asset.mimeType.startsWith('image/');
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onSelect(asset);
                      onClose();
                    }}
                    className="group text-left border border-hairline rounded-[4px] overflow-hidden bg-canvas hover:border-cobalt transition-colors"
                  >
                    <div className="aspect-video bg-structural flex items-center justify-center overflow-hidden relative">
                      {isImage ? (
                        <img
                          src={asset.url}
                          alt={asset.altText || asset.originalName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FileText className="w-8 h-8 text-muted" />
                      )}
                      <span className="hidden group-hover:flex items-center justify-center absolute inset-0 bg-obsidian/50 text-white">
                        <Check className="w-5 h-5" />
                      </span>
                    </div>
                    <div className="p-2">
                      <p className="text-xs font-medium text-ink truncate">{asset.originalName}</p>
                      <p className="text-[10px] font-mono text-muted truncate">{asset.category}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
