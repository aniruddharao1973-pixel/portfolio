import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import { applyReorder, reorderSchema, shouldIncludeDrafts } from '../utils/routeHelpers.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const pageUpdateSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  metaTitle: z.string().max(180).optional(),
  metaDescription: z.string().max(500).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  isVisible: z.boolean().optional(),
});

const navCreateSchema = z.object({
  location: z.enum(['HEADER', 'FOOTER']).default('HEADER'),
  label: z.string().min(1).max(80),
  path: z.string().min(1).max(200),
  isExternal: z.boolean().optional(),
  isVisible: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
  pageId: z.string().nullable().optional(),
});

const navUpdateSchema = navCreateSchema.partial();

router.get(
  '/navigation/all',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeHidden = Boolean(req.admin && req.query.includeHidden === 'true');
    const items = await prisma.navigationItem.findMany({
      where: includeHidden ? {} : { isVisible: true },
      orderBy: [{ location: 'asc' }, { order: 'asc' }],
    });

    res.json({
      success: true,
      data: {
        header: items.filter((i) => i.location === 'HEADER'),
        footer: items.filter((i) => i.location === 'FOOTER'),
        all: items,
      },
    });
  })
);

router.post(
  '/navigation',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = navCreateSchema.parse(req.body);
    const created = await prisma.navigationItem.create({
      data: parsed,
    });
    await recordRevision({
      entityType: 'NavigationItem',
      entityId: created.id,
      action: 'CREATE',
      summary: `Added ${created.location} nav item "${created.label}"`,
      newData: created,
      adminId: req.admin.id,
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/navigation/reorder',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { items } = reorderSchema.parse(req.body);
    await applyReorder('navigationItem', items, req.admin.id);
    res.json({ success: true, message: 'Navigation reordered' });
  })
);

router.put(
  '/navigation/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = navUpdateSchema.parse(req.body);
    const existing = await prisma.navigationItem.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Navigation item not found', 404);

    const updated = await prisma.navigationItem.update({
      where: { id: req.params.id },
      data: parsed,
    });

    await recordRevision({
      entityType: 'NavigationItem',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated nav item "${updated.label}"`,
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/navigation/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.navigationItem.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Navigation item not found', 404);

    await prisma.navigationItem.delete({ where: { id: req.params.id } });
    await recordRevision({
      entityType: 'NavigationItem',
      entityId: existing.id,
      action: 'DELETE',
      summary: `Deleted nav item "${existing.label}"`,
      previousData: existing,
      adminId: req.admin.id,
    });

    res.json({ success: true, message: 'Navigation item deleted' });
  })
);

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const pages = await prisma.sitePage.findMany({
      where: includeDrafts ? {} : { status: 'PUBLISHED' },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        slug: true,
        title: true,
        metaTitle: true,
        metaDescription: true,
        status: true,
        isVisible: true,
        order: true,
        updatedAt: true,
      },
    });
    res.json({ success: true, data: pages });
  })
);

router.get(
  '/:slug',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const page = await prisma.sitePage.findUnique({
      where: { slug: req.params.slug },
      include: {
        sections: {
          where: includeDrafts ? {} : { status: 'PUBLISHED', isVisible: true },
          orderBy: { order: 'asc' },
          include: {
            blocks: {
              where: includeDrafts ? {} : { status: 'PUBLISHED', isVisible: true },
              orderBy: { order: 'asc' },
              include: { mediaAsset: true },
            },
          },
        },
      },
    });

    if (!page || (!includeDrafts && page.status !== 'PUBLISHED')) {
      throw new AppError('Page not found', 404);
    }

    res.json({ success: true, data: page });
  })
);

router.put(
  '/:slug',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = pageUpdateSchema.parse(req.body);
    const existing = await prisma.sitePage.findUnique({ where: { slug: req.params.slug } });
    if (!existing) throw new AppError('Page not found', 404);

    const updated = await prisma.sitePage.update({
      where: { slug: req.params.slug },
      data: parsed,
    });

    await recordRevision({
      entityType: 'SitePage',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated page metadata for "${updated.slug}"`,
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

export default router;
