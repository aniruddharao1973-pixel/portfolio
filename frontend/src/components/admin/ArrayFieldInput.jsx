import { useState } from 'react';
import { Plus, X } from 'lucide-react';

export function ArrayFieldInput({
  label,
  values = [],
  onChange,
  placeholder = 'Add item...',
}) {
  const [draft, setDraft] = useState('');

  const addItem = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...(values || []), trimmed]);
    setDraft('');
  };

  const removeItem = (idx) => {
    onChange((values || []).filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      {label && <label className="eyebrow-label block">{label}</label>}
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="arch-input flex-1"
        />
        <button
          type="button"
          onClick={addItem}
          className="arch-btn-secondary px-3 py-2 text-xs shrink-0"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      {Array.isArray(values) && values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-structural border border-hairline rounded-[3px] text-xs text-ink"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="text-muted hover:text-crimson"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
