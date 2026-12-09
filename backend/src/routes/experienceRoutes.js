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

const experienceSchema = z.object({
  companyName: z.string().min(1).max(160),
  designation: z.string().min(1).max(160),
  employmentType: z.string().max(80).default(''),
  location: z.string().max(160).default(''),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().optional(),
  isCurrent: z.boolean().default(false),
  roleDescription: z.string().max(5000).default(''),
  responsibilities: z.array(z.string().min(1)).default([]),
  technologies: z.array(z.string().min(1)).default([]),
  keyContributions: z.array(z.string().min(1)).default([]),
  achievements: z.array(z.string().min(1)).default([]),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  order: z.number().int().min(0).default(0),
});

const experienceUpdateSchema = experienceSchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const items = await prisma.experience.findMany({
      where: {
        deletedAt: null,
        ...(includeDrafts ? {} : { status: 'PUBLISHED' }),
      },
      orderBy: [{ order: 'asc' }, { startDate: 'desc' }],
    });
    res.json({ success: true, data: items });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = experienceSchema.parse(req.body);
    const created = await prisma.experience.create({
      data: {
        ...parsed,
        endDate: parsed.isCurrent ? null : parsed.endDate ?? null,
      },
    });
    await recordRevision({
      entityType: 'Experience',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created experience at "${created.companyName}"`,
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
    await applyReorder('experience', items, req.admin.id);
    res.json({ success: true, message: 'Experience reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = experienceUpdateSchema.parse(req.body);
    const existing = await prisma.experience.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.deletedAt) throw new AppError('Experience record not found', 404);

    const updated = await prisma.experience.update({
      where: { id: req.params.id },
      data: {
        ...parsed,
        ...(parsed.isCurrent === true ? { endDate: null } : {}),
      },
    });

    await recordRevision({
      entityType: 'Experience',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated experience at "${updated.companyName}"`,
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
    const updated = await updateEntityPublishStatus('experience', req.params.id, req.body, req.admin.id);
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await softDeleteEntity('experience', req.params.id, req.admin.id);
    res.json({ success: true, message: 'Experience deleted' });
  })
);

export default router;
