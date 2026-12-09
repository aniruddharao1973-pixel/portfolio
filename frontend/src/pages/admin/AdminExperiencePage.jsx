import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, ArrowUp, ArrowDown, Globe, FileEdit } from 'lucide-react';
import { experienceApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ArrayFieldInput } from '../../components/admin/ArrayFieldInput.jsx';

const EMPTY_FORM = {
  companyName: '',
  designation: '',
  employmentType: '',
  location: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  roleDescription: '',
  responsibilities: [],
  technologies: [],
  keyContributions: [],
  achievements: [],
  status: 'DRAFT',
};

export function AdminExperiencePage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = () => {
    experienceApi.list(true).then((res) => setItems(res.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      companyName: item.companyName || '',
      designation: item.designation || '',
      employmentType: item.employmentType || '',
      location: item.location || '',
      startDate: item.startDate ? item.startDate.slice(0, 10) : '',
      endDate: item.endDate ? item.endDate.slice(0, 10) : '',
      isCurrent: Boolean(item.isCurrent),
      roleDescription: item.roleDescription || '',
      responsibilities: Array.isArray(item.responsibilities) ? item.responsibilities : [],
      technologies: Array.isArray(item.technologies) ? item.technologies : [],
      keyContributions: Array.isArray(item.keyContributions) ? item.keyContributions : [],
      achievements: Array.isArray(item.achievements) ? item.achievements : [],
      status: item.status || 'DRAFT',
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        endDate: form.isCurrent || !form.endDate ? null : form.endDate,
        order: editingId ? undefined : items.length + 1,
      };
      if (editingId) {
        await experienceApi.update(editingId, payload);
        toast.success('Experience updated');
      } else {
        await experienceApi.create(payload);
        toast.success('Experience created');
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to save experience');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item) => {
    const next = item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await experienceApi.setStatus(item.id, next);
    toast.success(`Marked as ${next}`);
    load();
  };

  const move = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setItems(copy);
    await experienceApi.reorder(copy.map((x, i) => ({ id: x.id, order: i + 1 })));
    toast.success('Order saved');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience record?')) return;
    await experienceApi.remove(id);
    toast.info('Experience deleted');
    if (editingId === id) resetForm();
    load();
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline flex items-center justify-between">
        <div>
          <p className="eyebrow-label">EXPERIENCE TIMELINE</p>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">Professional Experience</h1>
        </div>
        {editingId && (
          <button type="button" onClick={resetForm} className="arch-btn-secondary text-xs">
            <Plus className="w-4 h-4" /> New Entry
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="arch-card p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          {editingId ? 'Edit Experience Record' : 'Add Verified Experience'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Company Name *"
            value={form.companyName}
            onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            required
            placeholder="Designation / Role *"
            value={form.designation}
            onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Employment Type (e.g. Full-time)"
            value={form.employmentType}
            onChange={(e) => setForm((f) => ({ ...f, employmentType: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            className="arch-input"
          />
          <div className="space-y-1">
            <label className="eyebrow-label block">Start Date *</label>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              className="arch-input"
            />
          </div>
          <div className="space-y-1">
            <label className="eyebrow-label block">End Date</label>
            <input
              type="date"
              disabled={form.isCurrent}
              value={form.endDate}
              onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
              className="arch-input disabled:opacity-50"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(e) => setForm((f) => ({ ...f, isCurrent: e.target.checked }))}
            />
            <span>Currently working here</span>
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="arch-input w-40"
          >
            <option value="DRAFT">Draft (Unpublished)</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>

        <textarea
          rows={3}
          placeholder="Role description..."
          value={form.roleDescription}
          onChange={(e) => setForm((f) => ({ ...f, roleDescription: e.target.value }))}
          className="arch-input"
        />

        <ArrayFieldInput
          label="Responsibilities"
          values={form.responsibilities}
          onChange={(responsibilities) => setForm((f) => ({ ...f, responsibilities }))}
        />
        <ArrayFieldInput
          label="Key Contributions"
          values={form.keyContributions}
          onChange={(keyContributions) => setForm((f) => ({ ...f, keyContributions }))}
        />
        <ArrayFieldInput
          label="Verified Achievements"
          values={form.achievements}
          onChange={(achievements) => setForm((f) => ({ ...f, achievements }))}
        />
        <ArrayFieldInput
          label="Technologies Used"
          values={form.technologies}
          onChange={(technologies) => setForm((f) => ({ ...f, technologies }))}
        />

        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="arch-btn-primary">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : editingId ? 'Update Record' : 'Save Experience'}</span>
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="arch-btn-secondary">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="arch-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-semibold text-ink">{item.designation}</h3>
                <span
                  className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded-[2px] ${
                    item.status === 'PUBLISHED'
                      ? 'bg-emerald/15 text-emerald'
                      : 'bg-ochre/15 text-ochre'
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <p className="text-sm text-muted">
                {item.companyName} · {item.startDate?.slice(0, 10)} →{' '}
                {item.isCurrent ? 'Present' : item.endDate?.slice(0, 10) || 'N/A'}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => move(idx, -1)} className="p-1.5 border border-hairline rounded-[3px]">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => move(idx, 1)} className="p-1.5 border border-hairline rounded-[3px]">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => toggleStatus(item)}
                className="px-2.5 py-1.5 text-xs border border-hairline rounded-[3px] hover:border-cobalt"
                title="Toggle Publish"
              >
                {item.status === 'PUBLISHED' ? <FileEdit className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
              </button>
              <button type="button" onClick={() => startEdit(item)} className="arch-btn-secondary text-xs py-1.5 px-3">
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="p-1.5 text-crimson border border-hairline rounded-[3px] hover:bg-crimson/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
