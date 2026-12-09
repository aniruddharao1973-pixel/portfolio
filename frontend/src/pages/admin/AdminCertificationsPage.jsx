import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Globe, FileEdit, ArrowUp, ArrowDown } from 'lucide-react';
import { certificationsApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { MediaPickerModal } from '../../components/cms/MediaPickerModal.jsx';

const EMPTY_CERT = {
  name: '',
  issuingOrganization: '',
  completionDate: '',
  credentialId: '',
  verificationUrl: '',
  courseDetails: '',
  category: '',
  mediaAssetId: null,
  status: 'DRAFT',
};

export function AdminCertificationsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CERT);
  const [asset, setAsset] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => certificationsApi.list(true).then((r) => setItems(r.data || []));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        completionDate: form.completionDate || null,
        ...(editingId ? {} : { order: items.length + 1 }),
      };
      if (editingId) {
        await certificationsApi.update(editingId, payload);
        toast.success('Certification updated');
      } else {
        await certificationsApi.create(payload);
        toast.success('Certification added');
      }
      setEditingId(null);
      setForm(EMPTY_CERT);
      setAsset(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Save failed');
    }
  };

  const move = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setItems(copy);
    await certificationsApi.reorder(copy.map((x, i) => ({ id: x.id, order: i + 1 })));
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline flex items-center justify-between">
        <div>
          <p className="eyebrow-label">CREDENTIALS</p>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">Certifications &amp; Learning</h1>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={() => { setEditingId(null); setForm(EMPTY_CERT); setAsset(null); }}
            className="arch-btn-secondary text-xs"
          >
            <Plus className="w-4 h-4" /> New Entry
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="arch-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Certificate Name *"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            required
            placeholder="Issuing Organization *"
            value={form.issuingOrganization}
            onChange={(e) => setForm((f) => ({ ...f, issuingOrganization: e.target.value }))}
            className="arch-input"
          />
          <input
            type="date"
            value={form.completionDate}
            onChange={(e) => setForm((f) => ({ ...f, completionDate: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Credential ID"
            value={form.credentialId}
            onChange={(e) => setForm((f) => ({ ...f, credentialId: e.target.value }))}
            className="arch-input"
          />
          <input
            type="url"
            placeholder="Verification URL"
            value={form.verificationUrl}
            onChange={(e) => setForm((f) => ({ ...f, verificationUrl: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Category (e.g. Cloud, Data Engineering)"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="arch-input"
          />
        </div>

        <textarea
          rows={3}
          placeholder="Course details..."
          value={form.courseDetails}
          onChange={(e) => setForm((f) => ({ ...f, courseDetails: e.target.value }))}
          className="arch-input"
        />

        <div className="flex flex-wrap items-center gap-4">
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="arch-input w-40"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
          <button type="button" onClick={() => setPickerOpen(true)} className="arch-btn-secondary text-xs">
            {asset ? `Asset: ${asset.originalName}` : 'Attach Certificate Image / PDF'}
          </button>
        </div>

        <button type="submit" className="arch-btn-primary">
          <Save className="w-4 h-4" /> <span>{editingId ? 'Update Certification' : 'Save Certification'}</span>
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="arch-card p-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-ink">{item.name}</h3>
              <p className="text-xs text-muted">
                {item.issuingOrganization} · <strong>{item.status}</strong>
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => move(idx, -1)} className="p-1.5 border border-hairline rounded">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => move(idx, 1)} className="p-1.5 border border-hairline rounded">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await certificationsApi.setStatus(item.id, item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED');
                  load();
                }}
                className="p-1.5 border border-hairline rounded"
              >
                {item.status === 'PUBLISHED' ? <FileEdit className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setForm({
                    name: item.name,
                    issuingOrganization: item.issuingOrganization,
                    completionDate: item.completionDate ? item.completionDate.slice(0, 10) : '',
                    credentialId: item.credentialId || '',
                    verificationUrl: item.verificationUrl || '',
                    courseDetails: item.courseDetails || '',
                    category: item.category || '',
                    mediaAssetId: item.mediaAssetId || null,
                    status: item.status,
                  });
                  setAsset(item.mediaAsset || null);
                }}
                className="arch-btn-secondary text-xs py-1 px-3"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Delete certification?')) return;
                  await certificationsApi.remove(item.id);
                  load();
                }}
                className="p-1.5 text-crimson border border-hairline rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        category="CERTIFICATE"
        accept="image/*,application/pdf"
        onSelect={(selected) => {
          setAsset(selected);
          setForm((f) => ({ ...f, mediaAssetId: selected.id }));
        }}
      />
    </div>
  );
}
