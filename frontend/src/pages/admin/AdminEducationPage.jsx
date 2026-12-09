import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Globe, FileEdit, ArrowUp, ArrowDown } from 'lucide-react';
import { educationApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ArrayFieldInput } from '../../components/admin/ArrayFieldInput.jsx';
import { MediaPickerModal } from '../../components/cms/MediaPickerModal.jsx';

const EMPTY_EDU = {
  degree: '',
  institution: '',
  specialization: '',
  startYear: new Date().getFullYear() - 4,
  graduationYear: new Date().getFullYear(),
  isOngoing: false,
  description: '',
  academicAchievements: [],
  documentAssetId: null,
  status: 'DRAFT',
};

export function AdminEducationPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EDU);
  const [docAsset, setDocAsset] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => educationApi.list(true).then((r) => setItems(r.data || []));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        startYear: Number(form.startYear),
        graduationYear: form.isOngoing || !form.graduationYear ? null : Number(form.graduationYear),
        ...(editingId ? {} : { order: items.length + 1 }),
      };
      if (editingId) {
        await educationApi.update(editingId, payload);
        toast.success('Education updated');
      } else {
        await educationApi.create(payload);
        toast.success('Education added');
      }
      setEditingId(null);
      setForm(EMPTY_EDU);
      setDocAsset(null);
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
    await educationApi.reorder(copy.map((x, i) => ({ id: x.id, order: i + 1 })));
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline flex items-center justify-between">
        <div>
          <p className="eyebrow-label">ACADEMIC RECORDS</p>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">Education</h1>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={() => { setEditingId(null); setForm(EMPTY_EDU); setDocAsset(null); }}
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
            placeholder="Degree *"
            value={form.degree}
            onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            required
            placeholder="Institution *"
            value={form.institution}
            onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Specialization"
            value={form.specialization}
            onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
            className="arch-input"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              required
              placeholder="Start Year"
              value={form.startYear}
              onChange={(e) => setForm((f) => ({ ...f, startYear: e.target.value }))}
              className="arch-input"
            />
            <input
              type="number"
              disabled={form.isOngoing}
              placeholder="Grad Year"
              value={form.graduationYear || ''}
              onChange={(e) => setForm((f) => ({ ...f, graduationYear: e.target.value }))}
              className="arch-input disabled:opacity-50"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isOngoing}
              onChange={(e) => setForm((f) => ({ ...f, isOngoing: e.target.checked }))}
            />
            <span>Ongoing</span>
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="arch-input w-40"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
          <button type="button" onClick={() => setPickerOpen(true)} className="arch-btn-secondary text-xs">
            {docAsset ? `Document: ${docAsset.originalName}` : 'Attach Supporting Document'}
          </button>
        </div>

        <textarea
          rows={3}
          placeholder="Description..."
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="arch-input"
        />

        <ArrayFieldInput
          label="Academic Achievements"
          values={form.academicAchievements}
          onChange={(academicAchievements) => setForm((f) => ({ ...f, academicAchievements }))}
        />

        <button type="submit" className="arch-btn-primary">
          <Save className="w-4 h-4" /> <span>{editingId ? 'Update Education' : 'Save Education'}</span>
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="arch-card p-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-ink">{item.degree}</h3>
              <p className="text-xs text-muted">
                {item.institution} · {item.startYear}–{item.isOngoing ? 'Ongoing' : item.graduationYear} ·{' '}
                <strong>{item.status}</strong>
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
                  await educationApi.setStatus(item.id, item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED');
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
                    degree: item.degree,
                    institution: item.institution,
                    specialization: item.specialization || '',
                    startYear: item.startYear,
                    graduationYear: item.graduationYear || '',
                    isOngoing: item.isOngoing,
                    description: item.description || '',
                    academicAchievements: item.academicAchievements || [],
                    documentAssetId: item.documentAssetId || null,
                    status: item.status,
                  });
                  setDocAsset(item.documentAsset || null);
                }}
                className="arch-btn-secondary text-xs py-1 px-3"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Delete education record?')) return;
                  await educationApi.remove(item.id);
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
        category="DOCUMENT"
        accept="*"
        onSelect={(asset) => {
          setDocAsset(asset);
          setForm((f) => ({ ...f, documentAssetId: asset.id }));
        }}
      />
    </div>
  );
}
