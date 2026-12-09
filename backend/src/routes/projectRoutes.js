import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import { sanitizePlainText, sanitizeRichText } from '../utils/sanitize.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import {
  applyReorder,
  reorderSchema,
  shouldIncludeDrafts,
  softDeleteEntity,
  updateEntityPublishStatus,
} from '../utils/routeHelpers.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const projectSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(120).optional(),
  subtitle: z.string().max(300).default(''),
  summary: z.string().max(3000).default(''),
  category: z.string().max(120).default(''),
  technologies: z.array(z.string().min(1)).default([]),
  caseStudy: z.string().max(50000).default(''),
  architectureNotes: z.string().max(30000).default(''),
  technicalDocs: z.string().max(50000).default(''),
  demoType: z.enum(['NONE', 'DASHBOARD', 'CHART', 'TABLE', 'CUSTOM_EMBED']).default('NONE'),
  demoConfig: z.record(z.any()).default({}),
  coverImageId: z.string().nullable().optional(),
  galleryAssetIds: z.array(z.string()).default([]),
  repositoryUrl: z.string().max(500).default(''),
  liveUrl: z.string().max(500).default(''),
  isFeatured: z.boolean().default(false),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  order: z.number().int().min(0).default(0),
});

const projectUpdateSchema = projectSchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const { category, featured } = req.query;

    const projects = await prisma.project.findMany({
      where: {
        deletedAt: null,
        ...(includeDrafts ? {} : { status: 'PUBLISHED' }),
        ...(category ? { category: String(category) } : {}),
        ...(featured === 'true' ? { isFeatured: true } : {}),
      },
      include: { coverImage: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });

    res.json({ success: true, data: projects });
  })
);

router.get(
  '/:slug',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const project = await prisma.project.findUnique({
      where: { slug: req.params.slug },
      include: { coverImage: true },
    });

    if (!project || project.deletedAt || (!includeDrafts && project.status !== 'PUBLISHED')) {
      throw new AppError('Project not found', 404);
    }

    let galleryAssets = [];
    if (Array.isArray(project.galleryAssetIds) && project.galleryAssetIds.length > 0) {
      galleryAssets = await prisma.mediaAsset.findMany({
        where: { id: { in: project.galleryAssetIds } },
      });
    }

    res.json({
      success: true,
      data: {
        ...project,
        galleryAssets,
      },
    });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = projectSchema.parse(req.body);
    const slug = await generateUniqueSlug(
      parsed.slug || parsed.title,
      async (candidate) => Boolean(await prisma.project.findUnique({ where: { slug: candidate } })),
      'project'
    );

    const created = await prisma.project.create({
      data: {
        ...parsed,
        slug,
        title: sanitizePlainText(parsed.title),
        subtitle: sanitizePlainText(parsed.subtitle),
        summary: sanitizePlainText(parsed.summary),
        caseStudy: sanitizeRichText(parsed.caseStudy),
        architectureNotes: sanitizeRichText(parsed.architectureNotes),
        technicalDocs: sanitizeRichText(parsed.technicalDocs),
      },
      include: { coverImage: true },
    });

    await recordRevision({
      entityType: 'Project',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created project "${created.title}"`,
      newData: created,
      adminId: req.admin.id,
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/reorder',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { items } = reorderSchema.parse(req.body);
    await applyReorder('project', items, req.admin.id);
    res.json({ success: true, message: 'Projects reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = projectUpdateSchema.parse(req.body);
    const existing = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.deletedAt) throw new AppError('Project not found', 404);

    let nextSlug = existing.slug;
    if (parsed.slug && parsed.slug !== existing.slug) {
      nextSlug = await generateUniqueSlug(
        parsed.slug,
        async (candidate) => {
          const found = await prisma.project.findUnique({ where: { slug: candidate } });
          return Boolean(found && found.id !== existing.id);
        },
        'project'
      );
    }

    const updated = await prisma.project.update({
      where: { id: req.params.id },
      data: {
        ...parsed,
        slug: nextSlug,
        ...(parsed.title !== undefined ? { title: sanitizePlainText(parsed.title) } : {}),
        ...(parsed.subtitle !== undefined ? { subtitle: sanitizePlainText(parsed.subtitle) } : {}),
        ...(parsed.summary !== undefined ? { summary: sanitizePlainText(parsed.summary) } : {}),
        ...(parsed.caseStudy !== undefined ? { caseStudy: sanitizeRichText(parsed.caseStudy) } : {}),
        ...(parsed.architectureNotes !== undefined
          ? { architectureNotes: sanitizeRichText(parsed.architectureNotes) }
          : {}),
        ...(parsed.technicalDocs !== undefined
          ? { technicalDocs: sanitizeRichText(parsed.technicalDocs) }
          : {}),
      },
      include: { coverImage: true },
    });

    await recordRevision({
      entityType: 'Project',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated project "${updated.title}"`,
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/:id/status',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const updated = await updateEntityPublishStatus('project', req.params.id, req.body, req.admin.id);
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await softDeleteEntity('project', req.params.id, req.admin.id);
    res.json({ success: true, message: 'Project deleted' });
  })
);

export default router;
