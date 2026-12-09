import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import { applyReorder, reorderSchema } from '../utils/routeHelpers.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const socialCreateSchema = z.object({
  platform: z.string().min(1).max(60),
  label: z.string().min(1).max(80),
  url: z.string().max(500).default(''),
  iconName: z.string().max(60).optional(),
  isVisible: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

const socialUpdateSchema = socialCreateSchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeHidden = Boolean(req.admin && req.query.includeHidden === 'true');
    const links = await prisma.socialLink.findMany({
      where: includeHidden ? {} : { isVisible: true },
      orderBy: { order: 'asc' },
    });
    res.json({ success: true, data: links });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = socialCreateSchema.parse(req.body);
    const created = await prisma.socialLink.create({ data: parsed });
    await recordRevision({
      entityType: 'SocialLink',
      entityId: created.id,
      action: 'CREATE',
      summary: `Added social link "${created.platform}"`,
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
    await applyReorder('socialLink', items, req.admin.id);
    res.json({ success: true, message: 'Social links reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = socialUpdateSchema.parse(req.body);
    const existing = await prisma.socialLink.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Social link not found', 404);

    const updated = await prisma.socialLink.update({
      where: { id: req.params.id },
      data: parsed,
    });

    await recordRevision({
      entityType: 'SocialLink',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated social link "${updated.platform}"`,
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.socialLink.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Social link not found', 404);

    await prisma.socialLink.delete({ where: { id: req.params.id } });
    await recordRevision({
      entityType: 'SocialLink',
      entityId: existing.id,
      action: 'DELETE',
      summary: `Deleted social link "${existing.platform}"`,
      previousData: existing,
      adminId: req.admin.id,
    });

    res.json({ success: true, message: 'Social link deleted' });
  })
);

export default router;
