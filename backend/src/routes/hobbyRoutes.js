import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import {
  applyReorder,
  reorderSchema,
  shouldIncludeDrafts,
  softDeleteEntity,
  updateEntityPublishStatus,
} from '../utils/routeHelpers.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const hobbySchema = z.object({
  title: z.string().min(1).max(160),
  category: z.string().max(100).default(''),
  description: z.string().max(3000).default(''),
  mediaAssetId: z.string().nullable().optional(),
  isVisible: z.boolean().default(true),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('PUBLISHED'),
  order: z.number().int().min(0).default(0),
});

const hobbyUpdateSchema = hobbySchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeAll = shouldIncludeDrafts(req) || Boolean(req.admin && req.query.includeHidden === 'true');
    const items = await prisma.hobby.findMany({
      where: {
        deletedAt: null,
        ...(includeAll ? {} : { isVisible: true, status: 'PUBLISHED' }),
      },
      include: { mediaAsset: true },
      orderBy: { order: 'asc' },
    });
    res.json({ success: true, data: items });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = hobbySchema.parse(req.body);
    const created = await prisma.hobby.create({
      data: parsed,
      include: { mediaAsset: true },
    });
    await recordRevision({
      entityType: 'Hobby',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created hobby "${created.title}"`,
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
    await applyReorder('hobby', items, req.admin.id);
    res.json({ success: true, message: 'Hobbies reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = hobbyUpdateSchema.parse(req.body);
    const existing = await prisma.hobby.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.deletedAt) throw new AppError('Hobby not found', 404);

    const updated = await prisma.hobby.update({
      where: { id: req.params.id },
      data: parsed,
      include: { mediaAsset: true },
    });
    await recordRevision({
      entityType: 'Hobby',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated hobby "${updated.title}"`,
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
    const updated = await updateEntityPublishStatus('hobby', req.params.id, req.body, req.admin.id);
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await softDeleteEntity('hobby', req.params.id, req.admin.id);
    res.json({ success: true, message: 'Hobby deleted' });
  })
);

export default router;
