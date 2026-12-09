import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Link as LinkIcon,
  Code2,
} from 'lucide-react';

export function RichTextEditor({ value = '', onChange, minHeight = '200px', placeholder = 'Write content...' }) {
  const editorRef = useRef(null);
  const [sourceMode, setSourceMode] = useState(false);

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value, sourceMode]);

  const exec = (cmd, arg = null) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleLink = () => {
    if (sourceMode) return;
    const url = window.prompt('Enter URL (https://...)');
    if (url) {
      exec('createLink', url);
    }
  };

  return (
    <div className="border border-hairline rounded-[4px] bg-surface overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-structural border-b border-hairline">
        <button
          type="button"
          onClick={() => exec('bold')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Bold"
          disabled={sourceMode}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('italic')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Italic"
          disabled={sourceMode}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'h2')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Heading 2"
          disabled={sourceMode}
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'h3')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Heading 3"
          disabled={sourceMode}
        >
          <Heading3 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertUnorderedList')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Bullet List"
          disabled={sourceMode}
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertOrderedList')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Numbered List"
          disabled={sourceMode}
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'blockquote')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Blockquote"
          disabled={sourceMode}
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'pre')}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Code Block"
          disabled={sourceMode}
        >
          <Code className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleLink}
          className="p-1.5 rounded-[3px] hover:bg-surface text-ink disabled:opacity-40"
          title="Insert Link"
          disabled={sourceMode}
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setSourceMode((prev) => !prev)}
            className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-mono rounded-[3px] border ${
              sourceMode
                ? 'bg-obsidian text-white border-obsidian'
                : 'bg-surface text-muted border-hairline hover:text-ink'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{sourceMode ? 'Visual' : 'HTML'}</span>
          </button>
        </div>
      </div>

      {sourceMode ? (
        <textarea
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          style={{ minHeight }}
          className="w-full p-3.5 font-mono text-xs text-ink bg-surface focus:outline-none resize-y"
          placeholder={placeholder}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          style={{ minHeight }}
          className="p-4 prose-editorial focus:outline-none overflow-y-auto"
          data-placeholder={placeholder}
        />
      )}
    </div>
  );
}
