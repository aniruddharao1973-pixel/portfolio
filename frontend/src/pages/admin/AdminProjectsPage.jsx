import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Globe, FileEdit, ArrowUp, ArrowDown } from 'lucide-react';
import { projectsApi, pagesApi, contentApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ArrayFieldInput } from '../../components/admin/ArrayFieldInput.jsx';
import { RichTextEditor } from '../../components/common/RichTextEditor.jsx';
import { MediaPickerModal } from '../../components/cms/MediaPickerModal.jsx';

const EMPTY_PROJECT = {
  title: '',
  slug: '',
  subtitle: '',
  summary: '',
  category: '',
  technologies: [],
  caseStudy: '',
  architectureNotes: '',
  technicalDocs: '',
  demoType: 'NONE',
  demoConfigText: '{}',
  coverImageId: null,
  repositoryUrl: '',
  liveUrl: '',
  isFeatured: false,
  status: 'DRAFT',
};

export function AdminProjectsPage() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [emptyStateBlocks, setEmptyStateBlocks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [coverAsset, setCoverAsset] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    projectsApi.list({ includeDrafts: 'true' }).then((res) => setProjects(res.data || []));
    pagesApi.getBySlug('projects', true).then((res) => {
      const sec = res.data?.sections?.find((s) => s.key === 'empty_state');
      setEmptyStateBlocks(sec?.blocks || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (proj) => {
    setEditingId(proj.id);
    setForm({
      title: proj.title || '',
      slug: proj.slug || '',
      subtitle: proj.subtitle || '',
      summary: proj.summary || '',
      category: proj.category || '',
      technologies: Array.isArray(proj.technologies) ? proj.technologies : [],
      caseStudy: proj.caseStudy || '',
      architectureNotes: proj.architectureNotes || '',
      technicalDocs: proj.technicalDocs || '',
      demoType: proj.demoType || 'NONE',
      demoConfigText: JSON.stringify(proj.demoConfig || {}, null, 2),
      coverImageId: proj.coverImageId || null,
      repositoryUrl: proj.repositoryUrl || '',
      liveUrl: proj.liveUrl || '',
      isFeatured: Boolean(proj.isFeatured),
      status: proj.status || 'DRAFT',
    });
    setCoverAsset(proj.coverImage || null);
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setCoverAsset(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let parsedDemo = {};
    try {
      parsedDemo = form.demoConfigText.trim() ? JSON.parse(form.demoConfigText) : {};
    } catch {
      toast.error('Embedded Demo Config must be valid JSON.');
      return;
    }

    setSaving(true);
    try {
      const { demoConfigText, ...rest } = form;
      const payload = {
        ...rest,
        demoConfig: parsedDemo,
        ...(editingId ? {} : { order: projects.length + 1 }),
      };
      if (editingId) {
        await projectsApi.update(editingId, payload);
        toast.success('Project updated');
      } else {
        await projectsApi.create(payload);
        toast.success('Project created');
      }
      reset();
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setProjects(copy);
    await projectsApi.reorder(copy.map((p, i) => ({ id: p.id, order: i + 1 })));
    toast.success('Projects reordered');
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline flex items-center justify-between">
        <div>
          <p className="eyebrow-label">PORTFOLIO PROJECTS CMS</p>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">
            Projects &amp; Embedded Demonstrations
          </h1>
        </div>
        {editingId && (
          <button type="button" onClick={reset} className="arch-btn-secondary text-xs">
            <Plus className="w-4 h-4" /> New Project
          </button>
        )}
      </div>

      {/* Empty State Configurator */}
      <section className="arch-card p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink pb-2 border-b border-hairline">
          Public Empty State Copy (Displayed when 0 projects are published)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {emptyStateBlocks.map((blk) => (
            <div key={blk.id} className="space-y-1.5">
              <label className="eyebrow-label block">{blk.label || blk.key}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={blk.content}
                  onChange={(e) =>
                    setEmptyStateBlocks((prev) =>
                      prev.map((item) =>
                        item.id === blk.id ? { ...item, content: e.target.value } : item
                      )
                    )
                  }
                  className="arch-input flex-1"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await contentApi.updateBlock(blk.id, { content: blk.content, status: 'PUBLISHED' });
                    toast.success('Empty state block saved');
                  }}
                  className="arch-btn-secondary text-xs px-3"
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Project Editor */}
      <form onSubmit={handleSubmit} className="arch-card p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          {editingId ? 'Edit Project' : 'Create Future Project'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Project Title *"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="URL Slug (auto-generated if empty)"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="Category (e.g. Data Engineering)"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="arch-input"
          />
          <input
            type="url"
            placeholder="Repository URL (optional)"
            value={form.repositoryUrl}
            onChange={(e) => setForm((f) => ({ ...f, repositoryUrl: e.target.value }))}
            className="arch-input"
          />
          <input
            type="url"
            placeholder="Live Reference URL (optional)"
            value={form.liveUrl}
            onChange={(e) => setForm((f) => ({ ...f, liveUrl: e.target.value }))}
            className="arch-input"
          />
        </div>

        <textarea
          rows={3}
          placeholder="Executive Summary..."
          value={form.summary}
          onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
          className="arch-input"
        />

        <ArrayFieldInput
          label="Technologies"
          values={form.technologies}
          onChange={(technologies) => setForm((f) => ({ ...f, technologies }))}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <select
            value={form.demoType}
            onChange={(e) => setForm((f) => ({ ...f, demoType: e.target.value }))}
            className="arch-input"
          >
            <option value="NONE">Demo: None</option>
            <option value="DASHBOARD">Demo: Interactive Dashboard</option>
            <option value="CHART">Demo: Recharts Visualization</option>
            <option value="TABLE">Demo: Searchable Data Table</option>
            <option value="CUSTOM_EMBED">Demo: Custom Embed URL</option>
          </select>

          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="arch-input"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>

          <div className="flex items-center gap-3">
            {coverAsset?.url && (
              <img src={coverAsset.url} alt="Cover" className="w-12 h-12 object-cover rounded border" />
            )}
            <button type="button" onClick={() => setPickerOpen(true)} className="arch-btn-secondary text-xs">
              {coverAsset ? 'Change Cover Image' : 'Select Cover Image'}
            </button>
          </div>
        </div>

        {form.demoType !== 'NONE' && (
          <div className="space-y-1.5">
            <label className="eyebrow-label block">Embedded Demo JSON Configuration</label>
            <textarea
              rows={5}
              value={form.demoConfigText}
              onChange={(e) => setForm((f) => ({ ...f, demoConfigText: e.target.value }))}
              className="arch-input font-mono text-xs"
            />
          </div>
        )}

        <div className="space-y-2">
          <label className="eyebrow-label block">Case Study</label>
          <RichTextEditor
            value={form.caseStudy}
            onChange={(caseStudy) => setForm((f) => ({ ...f, caseStudy }))}
            minHeight="140px"
          />
        </div>

        <div className="space-y-2">
          <label className="eyebrow-label block">System Architecture Notes</label>
          <RichTextEditor
            value={form.architectureNotes}
            onChange={(architectureNotes) => setForm((f) => ({ ...f, architectureNotes }))}
            minHeight="120px"
          />
        </div>

        <div className="space-y-2">
          <label className="eyebrow-label block">Technical Documentation</label>
          <RichTextEditor
            value={form.technicalDocs}
            onChange={(technicalDocs) => setForm((f) => ({ ...f, technicalDocs }))}
            minHeight="120px"
          />
        </div>

        <button type="submit" disabled={saving} className="arch-btn-primary">
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}</span>
        </button>
      </form>

      <div className="space-y-3">
        {projects.length === 0 ? (
          <div className="arch-card p-6 text-sm text-muted">
            Zero project records exist in PostgreSQL (as configured for initial state).
          </div>
        ) : (
          projects.map((proj, idx) => (
            <div key={proj.id} className="arch-card p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-semibold text-ink">{proj.title}</h3>
                  <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-structural rounded">
                    {proj.status}
                  </span>
                </div>
                <p className="text-xs font-mono text-muted">/{proj.slug}</p>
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
                    await projectsApi.setStatus(proj.id, proj.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED');
                    load();
                  }}
                  className="p-1.5 border border-hairline rounded"
                >
                  {proj.status === 'PUBLISHED' ? <FileEdit className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                </button>
                <button type="button" onClick={() => startEdit(proj)} className="arch-btn-secondary text-xs py-1 px-3">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete project?')) return;
                    await projectsApi.remove(proj.id);
                    if (editingId === proj.id) reset();
                    load();
                  }}
                  className="p-1.5 text-crimson border border-hairline rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        category="PROJECT"
        onSelect={(asset) => {
          setCoverAsset(asset);
          setForm((f) => ({ ...f, coverImageId: asset.id }));
        }}
      />
    </div>
  );
}
