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

const educationSchema = z.object({
  degree: z.string().min(1).max(180),
  institution: z.string().min(1).max(200),
  specialization: z.string().max(180).default(''),
  startYear: z.coerce.number().int().min(1950).max(2100),
  graduationYear: z.coerce.number().int().min(1950).max(2100).nullable().optional(),
  isOngoing: z.boolean().default(false),
  description: z.string().max(4000).default(''),
  academicAchievements: z.array(z.string().min(1)).default([]),
  documentAssetId: z.string().nullable().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  order: z.number().int().min(0).default(0),
});

const educationUpdateSchema = educationSchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const items = await prisma.education.findMany({
      where: {
        deletedAt: null,
        ...(includeDrafts ? {} : { status: 'PUBLISHED' }),
      },
      include: { documentAsset: true },
      orderBy: [{ order: 'asc' }, { startYear: 'desc' }],
    });
    res.json({ success: true, data: items });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = educationSchema.parse(req.body);
    const created = await prisma.education.create({
      data: parsed,
      include: { documentAsset: true },
    });
    await recordRevision({
      entityType: 'Education',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created education "${created.degree}"`,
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
    await applyReorder('education', items, req.admin.id);
    res.json({ success: true, message: 'Education reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = educationUpdateSchema.parse(req.body);
    const existing = await prisma.education.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.deletedAt) throw new AppError('Education record not found', 404);

    const updated = await prisma.education.update({
      where: { id: req.params.id },
      data: parsed,
      include: { documentAsset: true },
    });
    await recordRevision({
      entityType: 'Education',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated education "${updated.degree}"`,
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
    const updated = await updateEntityPublishStatus('education', req.params.id, req.body, req.admin.id);
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await softDeleteEntity('education', req.params.id, req.admin.id);
    res.json({ success: true, message: 'Education deleted' });
  })
);

export default router;
