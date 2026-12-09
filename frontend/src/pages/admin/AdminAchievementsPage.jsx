import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Globe, FileEdit, ArrowUp, ArrowDown } from 'lucide-react';
import { achievementsApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY_ACH = {
  title: '',
  category: '',
  issuerOrContext: '',
  achievedDate: '',
  summary: '',
  measurableImpact: '',
  verificationUrl: '',
  status: 'DRAFT',
};

export function AdminAchievementsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ACH);

  const load = () => achievementsApi.list(true).then((r) => setItems(r.data || []));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        achievedDate: form.achievedDate || null,
        ...(editingId ? {} : { order: items.length + 1 }),
      };
      if (editingId) {
        await achievementsApi.update(editingId, payload);
        toast.success('Achievement updated');
      } else {
        await achievementsApi.create(payload);
        toast.success('Achievement added');
      }
      setEditingId(null);
      setForm(EMPTY_ACH);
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
    await achievementsApi.reorder(copy.map((x, i) => ({ id: x.id, order: i + 1 })));
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline flex items-center justify-between">
        <div>
          <p className="eyebrow-label">MILESTONES</p>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">Achievements</h1>
        </div>
        {editingId && (
          <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_ACH); }} className="arch-btn-secondary text-xs">
            <Plus className="w-4 h-4" /> New Entry
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="arch-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Achievement Title *"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Category (Award, Engineering Milestone, Impact...)"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Issuer or Project Context"
            value={form.issuerOrContext}
            onChange={(e) => setForm((f) => ({ ...f, issuerOrContext: e.target.value }))}
            className="arch-input"
          />
          <input
            type="date"
            value={form.achievedDate}
            onChange={(e) => setForm((f) => ({ ...f, achievedDate: e.target.value }))}
            className="arch-input"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Summary..."
          value={form.summary}
          onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
          className="arch-input"
        />
        <input
          type="text"
          placeholder="Verified Measurable Impact"
          value={form.measurableImpact}
          onChange={(e) => setForm((f) => ({ ...f, measurableImpact: e.target.value }))}
          className="arch-input"
        />
        <div className="flex flex-wrap gap-4">
          <input
            type="url"
            placeholder="Verification URL (optional)"
            value={form.verificationUrl}
            onChange={(e) => setForm((f) => ({ ...f, verificationUrl: e.target.value }))}
            className="arch-input flex-1"
          />
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="arch-input w-40"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>
        <button type="submit" className="arch-btn-primary">
          <Save className="w-4 h-4" /> <span>{editingId ? 'Update Achievement' : 'Save Achievement'}</span>
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="arch-card p-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-ink">{item.title}</h3>
              <p className="text-xs text-muted">
                {item.issuerOrContext || item.category} · <strong>{item.status}</strong>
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
                  await achievementsApi.setStatus(item.id, item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED');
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
                    title: item.title,
                    category: item.category || '',
                    issuerOrContext: item.issuerOrContext || '',
                    achievedDate: item.achievedDate ? item.achievedDate.slice(0, 10) : '',
                    summary: item.summary || '',
                    measurableImpact: item.measurableImpact || '',
                    verificationUrl: item.verificationUrl || '',
                    status: item.status,
                  });
                }}
                className="arch-btn-secondary text-xs py-1 px-3"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Delete achievement?')) return;
                  await achievementsApi.remove(item.id);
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
    </div>
  );
}
