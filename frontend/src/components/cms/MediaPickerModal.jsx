import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Upload, X, Check, FileText, Search, Image as ImageIcon } from 'lucide-react';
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
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="relative z-10 bg-white border border-slate-200/90 rounded-[24px] max-w-3xl w-full max-h-[86vh] flex flex-col shadow-[0_28px_72px_-20px_rgba(15,23,42,0.35)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-cobalt/10 text-cobalt flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </span>
                <h3 className="font-display font-semibold text-base text-ink">{title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-muted hover:text-ink transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Upload Bar */}
            <div className="p-5 border-b border-slate-100 bg-[#F8FAFC] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Alt text description (for accessibility)"
                  className="arch-input bg-white"
                />
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Optional image caption"
                  className="arch-input bg-white"
                />
              </div>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-cobalt text-white text-xs font-semibold rounded-full cursor-pointer hover:bg-cobaltHover shadow-sm transition-colors">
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

            {/* Search Filter */}
            <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter existing media..."
                  className="arch-input pl-9 py-1.5 rounded-full text-xs"
                />
              </div>
              <span className="text-xs font-mono text-muted ml-auto">
                {filteredAssets.length} item(s)
              </span>
            </div>

            {/* Grid */}
            <div className="p-5 overflow-y-auto flex-1">
              {loading ? (
                <p className="text-sm text-muted">Loading media library...</p>
              ) : filteredAssets.length === 0 ? (
                <div className="text-center py-10 text-sm text-muted border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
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
                        className="group text-left border border-slate-200/80 rounded-2xl overflow-hidden bg-white hover:border-cobalt hover:shadow-md transition-all"
                      >
                        <div className="aspect-video bg-slate-100 flex items-center justify-center overflow-hidden relative">
                          {isImage ? (
                            <img
                              src={asset.url}
                              alt={asset.altText || asset.originalName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <FileText className="w-8 h-8 text-muted" />
                          )}
                          <span className="hidden group-hover:flex items-center justify-center absolute inset-0 bg-cobalt/45 backdrop-blur-[1px] text-white">
                            <Check className="w-5 h-5 stroke-[2.5]" />
                          </span>
                        </div>
                        <div className="p-2.5">
                          <p className="text-xs font-medium text-ink truncate">
                            {asset.originalName}
                          </p>
                          <p className="text-[10px] font-mono text-muted truncate">
                            {asset.category}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
