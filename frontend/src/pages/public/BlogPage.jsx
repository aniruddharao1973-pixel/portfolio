import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, ArrowRight } from 'lucide-react';
import { blogApi } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { usePageContent } from '../../hooks/usePageContent.js';
import { SectionHeader } from '../../components/common/SectionHeader.jsx';
import { EditableBlock } from '../../components/cms/EditableBlock.jsx';
import { TiltCard3D } from '../../components/ui/TiltCard3D.jsx';

export function BlogPage() {
  const { isEditMode, previewDrafts } = useSite();
  const { getBlock, updateBlockState } = usePageContent('blog');
  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const eyebrow = getBlock('header', 'eyebrow', 'TECHNICAL WRITING');
  const heading = getBlock('header', 'heading', 'Technical Insights & Field Notes');
  const subtitle = getBlock('header', 'subtitle', '');
  const emptyTitle = getBlock('header', 'empty_title', 'No Articles Published Yet');
  const emptyDesc = getBlock('header', 'empty_description', '');

  useEffect(() => {
    blogApi
      .listCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  const loadPosts = (page = 1) => {
    setLoading(true);
    blogApi
      .listPosts({
        page,
        limit: 9,
        ...(activeCategory ? { category: activeCategory } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(isEditMode || previewDrafts ? { includeDrafts: 'true' } : {}),
      })
      .then((res) => {
        setPosts(res.data || []);
        setPagination(res.pagination || { page: 1, totalPages: 1 });
      })
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts(1);
  }, [activeCategory, isEditMode, previewDrafts]);

  return (
    <div className="container-editorial py-16 space-y-12">
      <SectionHeader
        eyebrowBlock={eyebrow}
        headingBlock={heading}
        subtitleBlock={subtitle}
        onBlockUpdated={updateBlockState}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('')}
            className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors ${
              activeCategory === ''
                ? 'bg-ink text-white'
                : 'bg-structural text-muted hover:text-ink'
            }`}
          >
            All Topics
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors ${
                activeCategory === cat.slug
                  ? 'bg-ink text-white'
                  : 'bg-structural text-muted hover:text-ink'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadPosts(1);
          }}
          className="flex gap-2 w-full lg:w-72"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-subtle absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search insights..."
              className="arch-input pl-10 rounded-full"
            />
          </div>
          <button type="submit" className="arch-btn-secondary text-xs px-4">
            Go
          </button>
        </form>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading articles...</p>
      ) : posts.length === 0 ? (
        <div className="bento-tile p-12 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mx-auto text-cobalt shadow-sm">
            <BookOpen className="w-5 h-5" />
          </div>
          <EditableBlock
            block={emptyTitle.block}
            value={emptyTitle.value}
            as="h2"
            className="font-display text-2xl font-semibold text-ink"
            onUpdated={updateBlockState}
          />
          <EditableBlock
            block={emptyDesc.block}
            value={emptyDesc.value}
            as="p"
            multiline
            className="text-base text-muted"
            onUpdated={updateBlockState}
          />
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <TiltCard3D key={post.id} className="group">
                <Link
                  to={`/blog/${post.slug}`}
                  className="bento-tile overflow-hidden flex flex-col h-full"
                >
                {post.featuredImage?.url && (
                  <div className="aspect-video bg-white border-b border-black/[0.05] overflow-hidden">
                    <img
                      src={post.featuredImage.url}
                      alt={post.featuredImage.altText || post.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="eyebrow-label">
                        {post.category?.name || 'Technical Note'}
                      </span>
                      {post.status === 'DRAFT' && (
                        <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase bg-amber-100 text-ochre rounded-full">
                          Draft
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-ink group-hover:text-cobalt transition-colors">
                      {post.title}
                    </h2>
                    {post.subtitle && (
                      <p className="text-sm text-muted line-clamp-2">{post.subtitle}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-black/[0.06] text-xs font-mono text-muted">
                    <span>
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString()
                        : 'Unpublished'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-sans font-semibold text-cobalt">
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
                </Link>
              </TiltCard3D>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => loadPosts(p)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full ${
                    pagination.page === p
                      ? 'bg-ink text-white'
                      : 'bg-structural text-muted hover:text-ink'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
