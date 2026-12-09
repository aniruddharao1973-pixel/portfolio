import { useEffect, useState } from 'react';
import { Upload, CheckCircle2, Trash2, Download } from 'lucide-react';
import { resumeApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export function AdminResumePage() {
  const { refreshSite } = useSite();
  const toast = useToast();
  const [resumes, setResumes] = useState([]);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = () => resumeApi.list().then((r) => setResumes(r.data || []));
  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await resumeApi.upload(file, { title: title.trim() || file.name, isActive: true });
      setTitle('');
      await refreshSite();
      toast.success('Resume PDF uploaded and set as active');
      load();
    } catch (err) {
      toast.error(err.message || 'Resume upload failed');
    } finally {
      setUploading(false);
    }
  };

  const activate = async (id) => {
    await resumeApi.activate(id);
    await refreshSite();
    toast.success('Active resume updated');
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this resume version?')) return;
    await resumeApi.remove(id);
    await refreshSite();
    toast.info('Resume deleted');
    load();
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline">
        <p className="eyebrow-label">DOCUMENTS</p>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">Resume Manager (PDF)</h1>
      </div>

      <div className="arch-card p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">Upload New Resume PDF</h2>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Version Title (e.g. Data & Full-Stack Resume 2026)"
            className="arch-input max-w-md"
          />
          <label className="arch-btn-primary cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload PDF Resume'}</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="space-y-3">
        {resumes.length === 0 ? (
          <div className="arch-card p-6 text-sm text-muted">
            No resume PDF uploaded yet. Upload one above to enable the public Download Resume button.
          </div>
        ) : (
          resumes.map((res) => (
            <div key={res.id} className="arch-card p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-semibold text-ink">{res.title}</h3>
                  {res.isActive && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase bg-emerald/15 text-emerald rounded">
                      <CheckCircle2 className="w-3 h-3" /> Active
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-muted">
                  {res.originalName} · {(res.sizeBytes / 1024).toFixed(1)} KB · Downloads: {res.downloadCount}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a href={res.url} target="_blank" rel="noopener noreferrer" className="arch-btn-secondary text-xs py-1.5 px-3">
                  <Download className="w-3.5 h-3.5" /> Preview
                </a>
                {!res.isActive && (
                  <button
                    type="button"
                    onClick={() => activate(res.id)}
                    className="arch-btn-primary text-xs py-1.5 px-3"
                  >
                    Set Active
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(res.id)}
                  className="p-1.5 text-crimson border border-hairline rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
