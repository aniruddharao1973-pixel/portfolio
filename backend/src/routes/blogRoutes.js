import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import { sanitizePlainText, sanitizeRichText } from '../utils/sanitize.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import {
  shouldIncludeDrafts,
  softDeleteEntity,
  updateEntityPublishStatus,
} from '../utils/routeHelpers.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const categorySchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(500).default(''),
  order: z.number().int().min(0).default(0),
});

const postSchema = z.object({
  categoryId: z.string().nullable().optional(),
  title: z.string().min(1).max(220),
  slug: z.string().max(140).optional(),
  subtitle: z.string().max(320).default(''),
  content: z.string().default(''),
  tags: z.array(z.string().min(1).max(60)).default([]),
  featuredImageId: z.string().nullable().optional(),
  publishedAt: z.coerce.date().nullable().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  seoTitle: z.string().max(180).default(''),
  seoDescription: z.string().max(500).default(''),
});

const postUpdateSchema = postSchema.partial();

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await prisma.blogCategory.findMany({
      orderBy: { order: 'asc' },
    });
    res.json({ success: true, data: categories });
  })
);

router.post(
  '/categories',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = categorySchema.parse(req.body);
    const slug = await generateUniqueSlug(
      parsed.name,
      async (candidate) => Boolean(await prisma.blogCategory.findUnique({ where: { slug: candidate } })),
      'category'
    );
    const created = await prisma.blogCategory.create({
      data: { ...parsed, slug },
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.put(
  '/categories/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = categorySchema.partial().parse(req.body);
    const existing = await prisma.blogCategory.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Blog category not found', 404);

    const updated = await prisma.blogCategory.update({
      where: { id: req.params.id },
      data: parsed,
    });
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/categories/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.blogCategory.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Blog category not found', 404);

    await prisma.blogCategory.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Blog category deleted' });
  })
);

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const categorySlug = req.query.category ? String(req.query.category) : '';
    const search = req.query.search ? String(req.query.search).trim() : '';
    const tag = req.query.tag ? String(req.query.tag).trim() : '';

    const where = {
      deletedAt: null,
      ...(includeDrafts ? {} : { status: 'PUBLISHED' }),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { subtitle: { contains: search, mode: 'insensitive' } },
              { content: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(tag
        ? {
            tags: {
              array_contains: [tag],
            },
          }
        : {}),
    };

    const [total, items] = await Promise.all([
      prisma.blogPost.count({ where }),
      prisma.blogPost.findMany({
        where,
        include: {
          category: true,
          featuredImage: true,
        },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  })
);

router.get(
  '/:slug',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const post = await prisma.blogPost.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: true,
        featuredImage: true,
      },
    });

    if (!post || post.deletedAt || (!includeDrafts && post.status !== 'PUBLISHED')) {
      throw new AppError('Article not found', 404);
    }

    res.json({ success: true, data: post });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = postSchema.parse(req.body);
    const slug = await generateUniqueSlug(
      parsed.slug || parsed.title,
      async (candidate) => Boolean(await prisma.blogPost.findUnique({ where: { slug: candidate } })),
      'article'
    );

    const publishedAt =
      parsed.status === 'PUBLISHED' ? parsed.publishedAt || new Date() : parsed.publishedAt || null;

    const created = await prisma.blogPost.create({
      data: {
        ...parsed,
        slug,
        title: sanitizePlainText(parsed.title),
        subtitle: sanitizePlainText(parsed.subtitle),
        content: sanitizeRichText(parsed.content),
        publishedAt,
      },
      include: { category: true, featuredImage: true },
    });

    await recordRevision({
      entityType: 'BlogPost',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created blog post "${created.title}"`,
      newData: { id: created.id, title: created.title, status: created.status },
      adminId: req.admin.id,
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = postUpdateSchema.parse(req.body);
    const existing = await prisma.blogPost.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.deletedAt) throw new AppError('Article not found', 404);

    let nextSlug = existing.slug;
    if (parsed.slug && parsed.slug !== existing.slug) {
      nextSlug = await generateUniqueSlug(
        parsed.slug,
        async (candidate) => {
          const found = await prisma.blogPost.findUnique({ where: { slug: candidate } });
          return Boolean(found && found.id !== existing.id);
        },
        'article'
      );
    }

    let nextPublishedAt = parsed.publishedAt !== undefined ? parsed.publishedAt : existing.publishedAt;
    if (parsed.status === 'PUBLISHED' && !nextPublishedAt) {
      nextPublishedAt = new Date();
    }

    const updated = await prisma.blogPost.update({
      where: { id: req.params.id },
      data: {
        ...parsed,
        slug: nextSlug,
        publishedAt: nextPublishedAt,
        ...(parsed.title !== undefined ? { title: sanitizePlainText(parsed.title) } : {}),
        ...(parsed.subtitle !== undefined ? { subtitle: sanitizePlainText(parsed.subtitle) } : {}),
        ...(parsed.content !== undefined ? { content: sanitizeRichText(parsed.content) } : {}),
      },
      include: { category: true, featuredImage: true },
    });

    await recordRevision({
      entityType: 'BlogPost',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated blog post "${updated.title}"`,
      previousData: { title: existing.title, status: existing.status },
      newData: { title: updated.title, status: updated.status },
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/:id/status',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const updated = await updateEntityPublishStatus('blogPost', req.params.id, req.body, req.admin.id);
    if (updated.status === 'PUBLISHED' && !updated.publishedAt) {
      const withDate = await prisma.blogPost.update({
        where: { id: updated.id },
        data: { publishedAt: new Date() },
      });
      return res.json({ success: true, data: withDate });
    }
    return res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await softDeleteEntity('blogPost', req.params.id, req.admin.id);
    res.json({ success: true, message: 'Article deleted' });
  })
);

export default router;
