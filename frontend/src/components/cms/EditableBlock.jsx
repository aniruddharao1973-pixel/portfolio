import { useState } from 'react';
import { Pencil, Save, X, FileEdit } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { contentApi } from '../../services/api.js';
import { RichTextEditor } from '../common/RichTextEditor.jsx';

export function EditableBlock({
  block,
  value,
  as: Tag = 'div',
  className = '',
  onUpdated,
  fallback = '',
  multiline = false,
  richText = false,
}) {
  const { isEditMode } = useSite();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [draftValue, setDraftValue] = useState('');
  const [saving, setSaving] = useState(false);

  const effectiveValue = value ?? fallback;
  const isRich = richText || block?.blockType === 'RICHTEXT';
  const isMultiline = multiline || block?.blockType === 'MULTILINE';

  const startEditing = (e) => {
    if (!isEditMode || !block) return;
    e.preventDefault();
    e.stopPropagation();
    setDraftValue(effectiveValue || '');
    setEditing(true);
  };

  const handleSave = async (saveAsDraft = false) => {
    if (!block) return;
    setSaving(true);
    try {
      const payload = saveAsDraft
        ? { content: draftValue, saveAsDraft: true }
        : { content: draftValue, status: 'PUBLISHED' };
      const res = await contentApi.updateBlock(block.id, payload);
      onUpdated?.(res.data);
      setEditing(false);
      toast.success(saveAsDraft ? 'Saved as draft' : 'Changes saved & published');
    } catch (err) {
      toast.error(err.message || 'Failed to save block');
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <div
        className="relative z-20 p-4 bg-white border-2 border-cobalt rounded-[16px] shadow-xl text-ink space-y-3 my-1 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between text-xs font-mono text-muted">
          <span>
            Editing: <strong className="text-ink">{block.label || block.key}</strong>
          </span>
          <span className="uppercase">{block.blockType}</span>
        </div>

        {isRich ? (
          <RichTextEditor value={draftValue} onChange={setDraftValue} minHeight="180px" />
        ) : isMultiline ? (
          <textarea
            value={draftValue}
            onChange={(e) => setDraftValue(e.target.value)}
            rows={4}
            className="arch-input font-sans text-sm"
            autoFocus
          />
        ) : (
          <input
            type="text"
            value={draftValue}
            onChange={(e) => setDraftValue(e.target.value)}
            className="arch-input font-sans text-sm"
            autoFocus
          />
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cobalt text-white text-xs font-medium rounded-[3px] hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save & Publish'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-structural text-ink border border-hairline text-xs font-medium rounded-[3px] hover:bg-hairline/60 disabled:opacity-50"
          >
            <FileEdit className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            disabled={saving}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-muted hover:text-ink"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    );
  }

  const editWrapperProps =
    isEditMode && block
      ? {
          onClick: startEditing,
          title: `Click to edit "${block.label || block.key}"`,
        }
      : {};

  const editHighlightClass =
    isEditMode && block
      ? 'group relative cursor-pointer outline outline-1 outline-dashed outline-cobalt/45 hover:outline-2 hover:outline-cobalt hover:bg-cobalt/[0.04] rounded-[10px] transition-all'
      : '';

  if (isRich) {
    return (
      <div className={`${editHighlightClass} ${className}`} {...editWrapperProps}>
        <div
          className="prose-editorial"
          dangerouslySetInnerHTML={{ __html: effectiveValue || '' }}
        />
        {isEditMode && block && (
          <span className="hidden group-hover:inline-flex items-center gap-1 absolute -top-3 right-1 px-1.5 py-0.5 text-[10px] font-mono uppercase bg-cobalt text-white rounded-[2px] shadow">
            <Pencil className="w-2.5 h-2.5" /> Edit
          </span>
        )}
      </div>
    );
  }

  return (
    <Tag className={`${editHighlightClass} ${className}`} {...editWrapperProps}>
      {effectiveValue || (isEditMode ? `[Empty: ${block?.label || block?.key}]` : '')}
      {isEditMode && block && (
        <span className="hidden group-hover:inline-flex items-center gap-1 ml-2 px-1.5 py-0.5 text-[10px] font-mono uppercase bg-cobalt text-white rounded-[2px] align-middle">
          <Pencil className="w-2.5 h-2.5" /> Edit
        </span>
      )}
    </Tag>
  );
}
