import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import { applyReorder, reorderSchema, shouldIncludeDrafts } from '../utils/routeHelpers.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const categoryCreateSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(500).default(''),
  isVisible: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

const categoryUpdateSchema = categoryCreateSchema.partial();

const skillCreateSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(1).max(120),
  description: z.string().max(1000).default(''),
  experienceLevel: z.string().max(60).nullable().optional(),
  iconName: z.string().max(80).default(''),
  logoAssetId: z.string().nullable().optional(),
  isVisible: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

const skillUpdateSchema = skillCreateSchema.partial();

router.get(
  '/',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeHidden = shouldIncludeDrafts(req) || Boolean(req.admin && req.query.includeHidden === 'true');
    const categories = await prisma.skillCategory.findMany({
      where: includeHidden ? {} : { isVisible: true },
      orderBy: { order: 'asc' },
      include: {
        skills: {
          where: includeHidden ? {} : { isVisible: true },
          orderBy: { order: 'asc' },
          include: { logoAsset: true },
        },
      },
    });
    res.json({ success: true, data: categories });
  })
);

router.post(
  '/categories',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = categoryCreateSchema.parse(req.body);
    const slug = await generateUniqueSlug(
      parsed.name,
      async (candidate) => Boolean(await prisma.skillCategory.findUnique({ where: { slug: candidate } })),
      'category'
    );
    const created = await prisma.skillCategory.create({
      data: { ...parsed, slug },
    });
    await recordRevision({
      entityType: 'SkillCategory',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created skill category "${created.name}"`,
      newData: created,
      adminId: req.admin.id,
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/categories/reorder',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { items } = reorderSchema.parse(req.body);
    await applyReorder('skillCategory', items, req.admin.id);
    res.json({ success: true, message: 'Skill categories reordered' });
  })
);

router.put(
  '/categories/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = categoryUpdateSchema.parse(req.body);
    const existing = await prisma.skillCategory.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Skill category not found', 404);

    const updated = await prisma.skillCategory.update({
      where: { id: req.params.id },
      data: parsed,
    });
    await recordRevision({
      entityType: 'SkillCategory',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated skill category "${updated.name}"`,
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/categories/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.skillCategory.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Skill category not found', 404);

    await prisma.skillCategory.delete({ where: { id: req.params.id } });
    await recordRevision({
      entityType: 'SkillCategory',
      entityId: existing.id,
      action: 'DELETE',
      summary: `Deleted skill category "${existing.name}"`,
      previousData: existing,
      adminId: req.admin.id,
    });
    res.json({ success: true, message: 'Skill category deleted' });
  })
);

router.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = skillCreateSchema.parse(req.body);
    const created = await prisma.skill.create({
      data: parsed,
      include: { logoAsset: true },
    });
    await recordRevision({
      entityType: 'Skill',
      entityId: created.id,
      action: 'CREATE',
      summary: `Added skill "${created.name}"`,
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
    await applyReorder('skill', items, req.admin.id);
    res.json({ success: true, message: 'Skills reordered' });
  })
);

router.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = skillUpdateSchema.parse(req.body);
    const existing = await prisma.skill.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Skill not found', 404);

    const updated = await prisma.skill.update({
      where: { id: req.params.id },
      data: parsed,
      include: { logoAsset: true },
    });
    await recordRevision({
      entityType: 'Skill',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated skill "${updated.name}"`,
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
    const existing = await prisma.skill.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Skill not found', 404);

    await prisma.skill.delete({ where: { id: req.params.id } });
    await recordRevision({
      entityType: 'Skill',
      entityId: existing.id,
      action: 'DELETE',
      summary: `Deleted skill "${existing.name}"`,
      previousData: existing,
      adminId: req.admin.id,
    });
    res.json({ success: true, message: 'Skill deleted' });
  })
);

export default router;
