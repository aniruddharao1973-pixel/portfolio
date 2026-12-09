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

const certSchema = z.object({
  name: z.string().min(1).max(200),
  issuingOrganization: z.string().min(1).max(160),
  completionDate: z.coerce.date().nullable().optional(),
  credentialId: z.string().max(160).default(''),
  verificationUrl: z.string().max(500).default(''),
  courseDetails: z.string().max(4000).default(''),
  category: z.string().max(120).default(''),
  mediaAssetId: z.string().nullable().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  order: z.number().int().min(0).default(0),
});

const certUpdateSchema = certSchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const items = await prisma.certification.findMany({
      where: {
        deletedAt: null,
        ...(includeDrafts ? {} : { status: 'PUBLISHED' }),
      },
      include: { mediaAsset: true },
      orderBy: [{ order: 'asc' }, { completionDate: 'desc' }],
    });
    res.json({ success: true, data: items });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = certSchema.parse(req.body);
    const created = await prisma.certification.create({
      data: parsed,
      include: { mediaAsset: true },
    });
    await recordRevision({
      entityType: 'Certification',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created certification "${created.name}"`,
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
    await applyReorder('certification', items, req.admin.id);
    res.json({ success: true, message: 'Certifications reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = certUpdateSchema.parse(req.body);
    const existing = await prisma.certification.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.deletedAt) throw new AppError('Certification not found', 404);

    const updated = await prisma.certification.update({
      where: { id: req.params.id },
      data: parsed,
      include: { mediaAsset: true },
    });
    await recordRevision({
      entityType: 'Certification',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated certification "${updated.name}"`,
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
    const updated = await updateEntityPublishStatus('certification', req.params.id, req.body, req.admin.id);
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await softDeleteEntity('certification', req.params.id, req.admin.id);
    res.json({ success: true, message: 'Certification deleted' });
  })
);

export default router;
