import { useState } from 'react';
import { Pencil, Save, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { profileApi } from '../../services/api.js';

export function EditableProfileField({
  field,
  label,
  value,
  as: Tag = 'span',
  className = '',
  multiline = false,
  placeholder = '',
}) {
  const { isEditMode, setProfile } = useSite();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const start = (e) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();
    setDraft(value || '');
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await profileApi.update({ [field]: draft });
      setProfile(res.data);
      setEditing(false);
      toast.success(`${label} updated`);
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <div
        className="relative z-20 p-4 bg-white border-2 border-cobalt rounded-[16px] shadow-xl text-ink space-y-2.5 my-1 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs font-mono text-muted">
          Editing Profile Field: <strong className="text-ink">{label}</strong>
        </div>
        {multiline ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            className="arch-input"
            autoFocus
          />
        ) : (
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="arch-input"
            autoFocus
          />
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-1 px-3 py-1 bg-cobalt text-white text-xs font-medium rounded-[3px] hover:bg-blue-700"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs text-muted hover:text-ink"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    );
  }

  const displayText = value || (isEditMode ? placeholder || `[Add ${label}]` : '');
  if (!displayText && !isEditMode) return null;

  return (
    <Tag
      onClick={start}
      className={`${className} ${
        isEditMode
          ? 'group cursor-pointer outline outline-1 outline-dashed outline-cobalt/45 hover:outline-2 hover:outline-cobalt hover:bg-cobalt/[0.04] rounded-[3px] px-0.5'
          : ''
      }`}
      title={isEditMode ? `Click to edit ${label}` : undefined}
    >
      {displayText}
      {isEditMode && (
        <span className="hidden group-hover:inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 text-[10px] font-mono uppercase bg-cobalt text-white rounded-[2px] align-middle">
          <Pencil className="w-2.5 h-2.5" /> Edit
        </span>
      )}
    </Tag>
  );
}
