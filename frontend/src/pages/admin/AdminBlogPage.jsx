import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Globe, FileEdit } from 'lucide-react';
import { blogApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ArrayFieldInput } from '../../components/admin/ArrayFieldInput.jsx';
import { RichTextEditor } from '../../components/common/RichTextEditor.jsx';
import { MediaPickerModal } from '../../components/cms/MediaPickerModal.jsx';

const EMPTY_POST = {
  categoryId: '',
  title: '',
  slug: '',
  subtitle: '',
  content: '',
  tags: [],
  featuredImageId: null,
  status: 'DRAFT',
  seoTitle: '',
  seoDescription: '',
};

export function AdminBlogPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_POST);
  const [featuredAsset, setFeaturedAsset] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => {
    blogApi.listCategories().then((r) => {
      const cats = r.data || [];
      setCategories(cats);
      setForm((f) => ({ ...f, categoryId: f.categoryId || cats[0]?.id || '' }));
    });
    blogApi.listPosts({ includeDrafts: 'true', limit: 50 }).then((r) => setPosts(r.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        categoryId: form.categoryId || null,
      };
      if (editingId) {
        await blogApi.updatePost(editingId, payload);
        toast.success('Article updated');
      } else {
        await blogApi.createPost(payload);
        toast.success('Article created');
      }
      setEditingId(null);
      setForm((f) => ({ ...EMPTY_POST, categoryId: categories[0]?.id || '' }));
      setFeaturedAsset(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Save failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline flex items-center justify-between">
        <div>
          <p className="eyebrow-label">TECHNICAL INSIGHTS</p>
          <h1 className="font-display text-2xl font-bold text-ink mt-1">Blog &amp; Articles</h1>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm({ ...EMPTY_POST, categoryId: categories[0]?.id || '' });
              setFeaturedAsset(null);
            }}
            className="arch-btn-secondary text-xs"
          >
            <Plus className="w-4 h-4" /> New Article
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="arch-card p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Article Title *"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="arch-input"
          />
          <select
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
            className="arch-input"
          >
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="URL Slug (auto-generated if blank)"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="arch-input"
          />
        </div>

        <div className="space-y-1.5">
          <label className="eyebrow-label block">Article Content</label>
          <RichTextEditor
            value={form.content}
            onChange={(content) => setForm((f) => ({ ...f, content }))}
            minHeight="240px"
          />
        </div>

        <ArrayFieldInput
          label="Tags"
          values={form.tags}
          onChange={(tags) => setForm((f) => ({ ...f, tags }))}
          placeholder="Add tag..."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="SEO Title"
            value={form.seoTitle}
            onChange={(e) => setForm((f) => ({ ...f, seoTitle: e.target.value }))}
            className="arch-input"
          />
          <input
            type="text"
            placeholder="SEO Meta Description"
            value={form.seoDescription}
            onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))}
            className="arch-input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="arch-input w-40"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
          <button type="button" onClick={() => setPickerOpen(true)} className="arch-btn-secondary text-xs">
            {featuredAsset ? `Featured: ${featuredAsset.originalName}` : 'Select Featured Image'}
          </button>
          <button type="submit" className="arch-btn-primary ml-auto">
            <Save className="w-4 h-4" /> <span>{editingId ? 'Update Article' : 'Save Article'}</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {posts.map((post) => (
          <div key={post.id} className="arch-card p-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-semibold text-ink">{post.title}</h3>
              <p className="text-xs text-muted">
                {post.category?.name || 'Uncategorized'} · <strong>{post.status}</strong> · /{post.slug}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  await blogApi.setStatus(post.id, post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED');
                  load();
                }}
                className="p-1.5 border border-hairline rounded"
              >
                {post.status === 'PUBLISHED' ? <FileEdit className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(post.id);
                  setForm({
                    categoryId: post.categoryId || '',
                    title: post.title,
                    slug: post.slug,
                    subtitle: post.subtitle || '',
                    content: post.content || '',
                    tags: Array.isArray(post.tags) ? post.tags : [],
                    featuredImageId: post.featuredImageId || null,
                    status: post.status,
                    seoTitle: post.seoTitle || '',
                    seoDescription: post.seoDescription || '',
                  });
                  setFeaturedAsset(post.featuredImage || null);
                }}
                className="arch-btn-secondary text-xs py-1 px-3"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Delete article?')) return;
                  await blogApi.removePost(post.id);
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
        category="BLOG"
        onSelect={(asset) => {
          setFeaturedAsset(asset);
          setForm((f) => ({ ...f, featuredImageId: asset.id }));
        }}
      />
    </div>
  );
}
