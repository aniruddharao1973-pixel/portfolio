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

const achievementSchema = z.object({
  title: z.string().min(1).max(200),
  category: z.string().max(120).default(''),
  issuerOrContext: z.string().max(160).default(''),
  achievedDate: z.coerce.date().nullable().optional(),
  summary: z.string().max(3000).default(''),
  measurableImpact: z.string().max(2000).default(''),
  verificationUrl: z.string().max(500).default(''),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  order: z.number().int().min(0).default(0),
});

const achievementUpdateSchema = achievementSchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const items = await prisma.achievement.findMany({
      where: {
        deletedAt: null,
        ...(includeDrafts ? {} : { status: 'PUBLISHED' }),
      },
      orderBy: [{ order: 'asc' }, { achievedDate: 'desc' }],
    });
    res.json({ success: true, data: items });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = achievementSchema.parse(req.body);
    const created = await prisma.achievement.create({ data: parsed });
    await recordRevision({
      entityType: 'Achievement',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created achievement "${created.title}"`,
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
    await applyReorder('achievement', items, req.admin.id);
    res.json({ success: true, message: 'Achievements reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = achievementUpdateSchema.parse(req.body);
    const existing = await prisma.achievement.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.deletedAt) throw new AppError('Achievement not found', 404);

    const updated = await prisma.achievement.update({
      where: { id: req.params.id },
      data: parsed,
    });
    await recordRevision({
      entityType: 'Achievement',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated achievement "${updated.title}"`,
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
    const updated = await updateEntityPublishStatus('achievement', req.params.id, req.body, req.admin.id);
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await softDeleteEntity('achievement', req.params.id, req.admin.id);
    res.json({ success: true, message: 'Achievement deleted' });
  })
);

export default router;
