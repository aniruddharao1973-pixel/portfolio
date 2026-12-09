import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { optionalAdmin, requireAdmin } from '../middleware/auth.js';
import { sanitizePlainText, sanitizeRichText } from '../utils/sanitize.js';
import { applyReorder, reorderSchema, shouldIncludeDrafts } from '../utils/routeHelpers.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const settingsSchema = z.object({
  siteTitle: z.string().min(1).max(160).optional(),
  metaDescription: z.string().max(500).optional(),
  personalName: z.string().max(120).optional(),
  designation: z.string().min(1).max(160).optional(),
  copyrightText: z.string().max(240).optional(),
  footerSummary: z.string().max(1000).optional(),
  contactEmail: z.string().max(160).optional(),
  contactLocation: z.string().max(160).optional(),
  githubUsername: z.string().max(100).optional(),
  ogImageId: z.string().nullable().optional(),
  sectionVisibility: z.record(z.boolean()).optional(),
  designConfig: z.record(z.any()).optional(),
  seoConfig: z.record(z.any()).optional(),
});

const blockCreateSchema = z.object({
  sectionId: z.string().min(1),
  key: z.string().min(1).max(100),
  label: z.string().max(160).optional(),
  blockType: z.enum(['TEXT', 'MULTILINE', 'RICHTEXT', 'IMAGE', 'BUTTON', 'BADGE', 'JSON']).default('TEXT'),
  content: z.string().optional(),
  draftContent: z.string().nullable().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('PUBLISHED'),
  isVisible: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
  metadata: z.record(z.any()).optional(),
  mediaAssetId: z.string().nullable().optional(),
});

const blockUpdateSchema = z.object({
  label: z.string().max(160).optional(),
  blockType: z.enum(['TEXT', 'MULTILINE', 'RICHTEXT', 'IMAGE', 'BUTTON', 'BADGE', 'JSON']).optional(),
  content: z.string().optional(),
  draftContent: z.string().nullable().optional(),
  saveAsDraft: z.boolean().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  isVisible: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
  metadata: z.record(z.any()).optional(),
  mediaAssetId: z.string().nullable().optional(),
});

const sectionUpdateSchema = z.object({
  title: z.string().max(200).optional(),
  subtitle: z.string().max(1000).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  isVisible: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
  metadata: z.record(z.any()).optional(),
});

function sanitizeBlockContent(blockType, value) {
  if (value === undefined || value === null) return value;
  if (blockType === 'RICHTEXT') return sanitizeRichText(value);
  if (blockType === 'JSON') return String(value);
  return sanitizePlainText(value);
}

router.get(
  '/settings',
  asyncHandler(async (req, res) => {
    const settings = await prisma.siteSettings.findUnique({
      where: { siteKey: 'default' },
      include: { ogImage: true },
    });
    res.json({ success: true, data: settings });
  })
);

router.put(
  '/settings',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = settingsSchema.parse(req.body);
    const existing = await prisma.siteSettings.findUnique({
      where: { siteKey: 'default' },
    });

    const updated = await prisma.siteSettings.update({
      where: { siteKey: 'default' },
      data: parsed,
      include: { ogImage: true },
    });

    await recordRevision({
      entityType: 'SiteSettings',
      entityId: updated.id,
      action: 'UPDATE',
      summary: 'Updated site settings',
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.get(
  '/blocks',
  optionalAdmin,
  asyncHandler(async (req, res) => {
    const includeDrafts = shouldIncludeDrafts(req);
    const { pageSlug, sectionKey } = req.query;

    const blocks = await prisma.contentBlock.findMany({
      where: {
        ...(includeDrafts ? {} : { status: 'PUBLISHED', isVisible: true }),
        ...(pageSlug || sectionKey
          ? {
              section: {
                ...(sectionKey ? { key: String(sectionKey) } : {}),
                ...(pageSlug ? { page: { slug: String(pageSlug) } } : {}),
              },
            }
          : {}),
      },
      include: {
        mediaAsset: true,
        section: {
          select: {
            id: true,
            key: true,
            page: { select: { slug: true } },
          },
        },
      },
      orderBy: { order: 'asc' },
    });

    res.json({ success: true, data: blocks });
  })
);

router.post(
  '/blocks',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = blockCreateSchema.parse(req.body);
    const created = await prisma.contentBlock.create({
      data: {
        ...parsed,
        content: sanitizeBlockContent(parsed.blockType, parsed.content || ''),
        draftContent:
          parsed.draftContent !== undefined
            ? sanitizeBlockContent(parsed.blockType, parsed.draftContent)
            : null,
      },
      include: { mediaAsset: true },
    });

    await recordRevision({
      entityType: 'ContentBlock',
      entityId: created.id,
      action: 'CREATE',
      summary: `Created content block "${created.key}"`,
      newData: created,
      adminId: req.admin.id,
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/blocks/reorder',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { items } = reorderSchema.parse(req.body);
    await applyReorder('contentBlock', items, req.admin.id);
    res.json({ success: true, message: 'Content blocks reordered' });
  })
);

router.put(
  '/blocks/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = blockUpdateSchema.parse(req.body);
    const existing = await prisma.contentBlock.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Content block not found', 404);

    const effectiveType = parsed.blockType || existing.blockType;
    const { saveAsDraft, ...rest } = parsed;
    const updateData = { ...rest };

    if (saveAsDraft && parsed.content !== undefined) {
      updateData.draftContent = sanitizeBlockContent(effectiveType, parsed.content);
      delete updateData.content;
    } else {
      if (parsed.content !== undefined) {
        updateData.content = sanitizeBlockContent(effectiveType, parsed.content);
        if (parsed.draftContent === undefined) {
          updateData.draftContent = null;
        }
      }
      if (parsed.draftContent !== undefined) {
        updateData.draftContent = sanitizeBlockContent(effectiveType, parsed.draftContent);
      }
    }

    const updated = await prisma.contentBlock.update({
      where: { id: req.params.id },
      data: updateData,
      include: { mediaAsset: true },
    });

    await recordRevision({
      entityType: 'ContentBlock',
      entityId: updated.id,
      action: saveAsDraft ? 'DRAFT_SAVE' : 'UPDATE',
      summary: `Updated block "${updated.key}"`,
      previousData: { content: existing.content, status: existing.status },
      newData: { content: updated.content, draftContent: updated.draftContent, status: updated.status },
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/blocks/:id/publish',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.contentBlock.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Content block not found', 404);

    const status = req.body?.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';
    const nextContent =
      status === 'PUBLISHED' && existing.draftContent !== null
        ? existing.draftContent
        : existing.content;

    const updated = await prisma.contentBlock.update({
      where: { id: req.params.id },
      data: {
        content: nextContent,
        draftContent: status === 'PUBLISHED' ? null : existing.draftContent,
        status,
      },
      include: { mediaAsset: true },
    });

    await recordRevision({
      entityType: 'ContentBlock',
      entityId: updated.id,
      action: status === 'PUBLISHED' ? 'PUBLISH' : 'UNPUBLISH',
      summary: `${status === 'PUBLISHED' ? 'Published' : 'Unpublished'} block "${updated.key}"`,
      previousData: { status: existing.status },
      newData: { status: updated.status },
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/sections/reorder',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { items } = reorderSchema.parse(req.body);
    await applyReorder('contentSection', items, req.admin.id);
    res.json({ success: true, message: 'Sections reordered' });
  })
);

router.put(
  '/sections/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = sectionUpdateSchema.parse(req.body);
    const existing = await prisma.contentSection.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Content section not found', 404);

    const updated = await prisma.contentSection.update({
      where: { id: req.params.id },
      data: parsed,
    });

    await recordRevision({
      entityType: 'ContentSection',
      entityId: updated.id,
      action: 'UPDATE',
      summary: `Updated section "${updated.key}"`,
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

export default router;
