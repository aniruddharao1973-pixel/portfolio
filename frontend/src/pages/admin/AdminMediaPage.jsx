import { useEffect, useState } from 'react';
import { Upload, Trash2, FileText, Save, RefreshCw } from 'lucide-react';
import { mediaApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

const CATEGORIES = [
  'ALL',
  'PROFILE',
  'BLOG',
  'HOBBY',
  'CERTIFICATE',
  'DOCUMENT',
  'PROJECT',
  'GENERATED',
  'GENERAL',
];

export function AdminMediaPage() {
  const toast = useToast();
  const [assets, setAssets] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [uploadCat, setUploadCat] = useState('GENERAL');
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = () => {
    mediaApi
      .list(categoryFilter === 'ALL' ? {} : { category: categoryFilter })
      .then((r) => setAssets(r.data || []));
  };

  useEffect(() => {
    load();
  }, [categoryFilter]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await mediaApi.upload(file, {
        category: uploadCat,
        altText: altText.trim() || file.name,
        caption: caption.trim(),
      });
      setAltText('');
      setCaption('');
      toast.success('Media asset uploaded');
      load();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (assetId, file) => {
    if (!file) return;
    try {
      await mediaApi.update(assetId, { file });
      toast.success('File replaced');
      load();
    } catch (err) {
      toast.error(err.message || 'Replace failed');
    }
  };

  const saveMeta = async (asset) => {
    try {
      await mediaApi.update(asset.id, {
        altText: asset.altText,
        caption: asset.caption,
      });
      toast.success('Asset metadata saved');
    } catch (err) {
      toast.error(err.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this file from storage and database?')) return;
    await mediaApi.remove(id);
    toast.info('Media deleted');
    load();
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline">
        <p className="eyebrow-label">ASSET STORAGE</p>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">Media Library</h1>
      </div>

      <div className="arch-card p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">Upload Image or PDF</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            className="arch-input"
          >
            {CATEGORIES.filter((c) => c !== 'ALL').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Alt Text (accessibility)"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Caption (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="arch-input"
          />
        </div>

        <label className="arch-btn-primary cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Select Image or PDF to Upload'}</span>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategoryFilter(c)}
            className={`px-3 py-1.5 text-xs font-mono rounded-[3px] border ${
              categoryFilter === c
                ? 'bg-obsidian text-white border-obsidian'
                : 'bg-surface text-muted border-hairline'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {assets.map((asset) => {
          const isImage = asset.mimeType.startsWith('image/');
          return (
            <div key={asset.id} className="arch-card overflow-hidden flex flex-col">
              <div className="aspect-video bg-structural border-b border-hairline flex items-center justify-center overflow-hidden">
                {isImage ? (
                  <img src={asset.url} alt={asset.altText || asset.originalName} className="w-full h-full object-cover" />
                ) : (
                  <a href={asset.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-cobalt">
                    <FileText className="w-10 h-10" />
                    <span className="text-xs font-mono">Open PDF</span>
                  </a>
                )}
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted">
                    <span>{asset.category}</span>
                    <span>Used in {asset.usageCount} place(s)</span>
                  </div>
                  <p className="text-sm font-medium text-ink truncate">{asset.originalName}</p>
                  <input
                    type="text"
                    value={asset.altText}
                    onChange={(e) =>
                      setAssets((prev) =>
                        prev.map((a) => (a.id === asset.id ? { ...a, altText: e.target.value } : a))
                      )
                    }
                    placeholder="Alt text"
                    className="arch-input text-xs py-1.5"
                  />
                  <input
                    type="text"
                    value={asset.caption}
                    onChange={(e) =>
                      setAssets((prev) =>
                        prev.map((a) => (a.id === asset.id ? { ...a, caption: e.target.value } : a))
                      )
                    }
                    placeholder="Caption"
                    className="arch-input text-xs py-1.5"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-hairline gap-2">
                  <button
                    type="button"
                    onClick={() => saveMeta(asset)}
                    className="arch-btn-secondary text-xs py-1 px-2.5"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>
                  <label className="arch-btn-secondary text-xs py-1 px-2.5 cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" /> Replace
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={(e) => handleReplace(asset.id, e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="p-1.5 text-crimson border border-hairline rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
