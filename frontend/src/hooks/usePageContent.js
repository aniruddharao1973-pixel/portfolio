import { useCallback, useEffect, useState } from 'react';
import { pagesApi } from '../services/api.js';
import { useSite } from '../context/SiteContext.jsx';

export function usePageContent(slug, customTitle = null) {
  const { isEditMode, previewDrafts, settings } = useSite();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const shouldPreview = isEditMode || previewDrafts;

  const fetchPage = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await pagesApi.getBySlug(slug, shouldPreview);
      setPage(res.data || null);
    } catch (err) {
      setError(err.message || 'Unable to load page content');
    } finally {
      setLoading(false);
    }
  }, [slug, shouldPreview]);

  useEffect(() => {
    fetchPage();
  }, [fetchPage]);

  useEffect(() => {
    const title = customTitle || page?.metaTitle || settings?.siteTitle || 'Engineering Portfolio';
    const description = page?.metaDescription || settings?.metaDescription || '';
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && description) {
      metaDesc.setAttribute('content', description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && description) {
      ogDesc.setAttribute('content', description);
    }
  }, [customTitle, page, settings]);

  const getBlock = useCallback(
    (sectionKey, blockKey, fallback = '') => {
      const section = page?.sections?.find((s) => s.key === sectionKey);
      const block = section?.blocks?.find((b) => b.key === blockKey);
      if (!block) return { block: null, value: fallback };
      const value =
        shouldPreview && block.draftContent !== null && block.draftContent !== undefined
          ? block.draftContent
          : block.content;
      return { block, value: value ?? fallback };
    },
    [page, shouldPreview]
  );

  const updateBlockState = useCallback((updatedBlock) => {
    setPage((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map((section) => ({
          ...section,
          blocks: section.blocks.map((blk) =>
            blk.id === updatedBlock.id ? { ...blk, ...updatedBlock } : blk
          ),
        })),
      };
    });
  }, []);

  return {
    page,
    loading,
    error,
    getBlock,
    updateBlockState,
    refreshPage: fetchPage,
  };
}
