import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { blogApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';

export function BlogPostPage() {
  const { slug } = useParams();
  const { isEditMode, previewDrafts } = useSite();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  usePageContent('blog', post ? post.seoTitle || post.title : null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    blogApi
      .getBySlug(slug, isEditMode || previewDrafts)
      .then((res) => setPost(res.data))
      .catch((err) => setError(err.message || 'Article not found'))
      .finally(() => setLoading(false));
  }, [slug, isEditMode, previewDrafts]);

  if (loading) {
    return (
      <div className="container-editorial py-16">
        <p className="text-sm text-muted">Loading article...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container-editorial py-16 space-y-4">
        <p className="text-crimson font-medium">{error || 'Article not found'}</p>
        <Link to="/blog" className="arch-btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Back to Insights
        </Link>
      </div>
    );
  }

  const tags = Array.isArray(post.tags) ? post.tags : [];

  return (
    <article className="container-editorial py-16 max-w-4xl space-y-8">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-cobalt"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Technical Insights
      </Link>

      <header className="space-y-4 pb-6 border-b border-black/[0.06]">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="eyebrow-label">{post.category?.name || 'Engineering'}</span>
          {post.publishedAt && (
            <span className="inline-flex items-center gap-1 font-mono">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.publishedAt).toLocaleDateString()}
            </span>
          )}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-ink leading-[1.08] tracking-[-0.03em]">
          {post.title}
        </h1>
        {post.subtitle && <p className="text-lg sm:text-xl text-muted">{post.subtitle}</p>}
      </header>

      {post.featuredImage?.url && (
        <div className="rounded-[28px] overflow-hidden border border-black/[0.06] shadow-bento">
          <img
            src={post.featuredImage.url}
            alt={post.featuredImage.altText || post.title}
            className="w-full max-h-[440px] object-cover"
          />
        </div>
      )}

      <div className="arch-card p-7 sm:p-11">
        <div className="prose-editorial" dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <Tag className="w-4 h-4 text-muted" />
          {tags.map((t) => (
            <span key={t} className="px-3 py-1 text-xs font-medium bg-structural rounded-full">
              #{t}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
