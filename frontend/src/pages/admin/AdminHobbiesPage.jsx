import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';
import { hobbiesApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { MediaPickerModal } from '../../components/cms/MediaPickerModal.jsx';

const EMPTY_HOBBY = {
  title: '',
  category: '',
  description: '',
  mediaAssetId: null,
  isVisible: true,
  status: 'PUBLISHED',
};

export function AdminHobbiesPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_HOBBY);
  const [asset, setAsset] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => hobbiesApi.list(true).then((r) => setItems(r.data || []));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, ...(editingId ? {} : { order: items.length + 1 }) };
      if (editingId) {
        await hobbiesApi.update(editingId, payload);
        toast.success('Hobby updated');
      } else {
        await hobbiesApi.create(payload);
        toast.success('Hobby added');
      }
      setEditingId(null);
      setForm(EMPTY_HOBBY);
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
    await hobbiesApi.reorder(copy.map((x, i) => ({ id: x.id, order: i + 1 })));
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline flex items-center justify-between">
        <div>
          <p className="eyebrow-label">PERSONAL INTERESTS</p>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">Hobbies &amp; Interests</h1>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={() => { setEditingId(null); setForm(EMPTY_HOBBY); setAsset(null); }}
            className="arch-btn-secondary text-xs"
          >
            <Plus className="w-4 h-4" /> New Hobby
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="arch-card p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Hobby Title *"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="arch-input"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Description..."
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="arch-input"
        />
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isVisible}
              onChange={(e) => setForm((f) => ({ ...f, isVisible: e.target.checked }))}
            />
            <span>Visible on public portfolio</span>
          </label>
          <button type="button" onClick={() => setPickerOpen(true)} className="arch-btn-secondary text-xs">
            {asset ? `Image: ${asset.originalName}` : 'Select / Upload Image'}
          </button>
        </div>
        <button type="submit" className="arch-btn-primary">
          <Save className="w-4 h-4" /> <span>{editingId ? 'Update Hobby' : 'Add Hobby'}</span>
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.id} className="arch-card p-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-ink">{item.title}</h3>
              <p className="text-xs text-muted">
                {item.category || 'General'} · {item.isVisible ? 'Visible' : 'Hidden'}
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
                  await hobbiesApi.update(item.id, { isVisible: !item.isVisible });
                  load();
                }}
                className="p-1.5 border border-hairline rounded"
              >
                {item.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setForm({
                    title: item.title,
                    category: item.category || '',
                    description: item.description || '',
                    mediaAssetId: item.mediaAssetId || null,
                    isVisible: item.isVisible,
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
                  if (!window.confirm('Delete hobby?')) return;
                  await hobbiesApi.remove(item.id);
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
        category="HOBBY"
        onSelect={(selected) => {
          setAsset(selected);
          setForm((f) => ({ ...f, mediaAssetId: selected.id }));
        }}
      />
    </div>
  );
}
