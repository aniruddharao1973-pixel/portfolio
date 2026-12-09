import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Pencil, Check, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { pagesApi } from '../../services/api.js';

export function EditableNavItem({ item, className = '', activeClassName = '', onClick }) {
  const { isEditMode, refreshSite } = useSite();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(item.label);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!label.trim()) return;
    setSaving(true);
    try {
      await pagesApi.updateNav(item.id, { label: label.trim() });
      await refreshSite();
      setEditing(false);
      toast.success('Navigation label updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update navigation');
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="inline-flex items-center gap-1 bg-surface border border-cobalt rounded-[3px] px-1.5 py-0.5">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-24 text-xs text-ink bg-transparent focus:outline-none"
          autoFocus
        />
        <button
          type="submit"
          disabled={saving}
          className="text-emerald hover:text-green-800"
          title="Save"
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setLabel(item.label);
            setEditing(false);
          }}
          className="text-muted hover:text-ink"
          title="Cancel"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </form>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 group">
      {item.isExternal ? (
        <a
          href={item.path}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
          onClick={onClick}
        >
          {item.label}
        </a>
      ) : (
        <NavLink
          to={item.path}
          onClick={onClick}
          className={({ isActive }) => `${className} ${isActive ? activeClassName : ''}`}
        >
          {item.label}
        </NavLink>
      )}
      {isEditMode && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setLabel(item.label);
            setEditing(true);
          }}
          className="p-0.5 rounded bg-cobalt/15 text-cobalt hover:bg-cobalt hover:text-white transition-colors"
          title={`Edit "${item.label}" navigation label`}
        >
          <Pencil className="w-2.5 h-2.5" />
        </button>
      )}
    </span>
  );
}
