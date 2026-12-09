import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { storageService } from '../config/storage.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadMediaAsset } from '../middleware/upload.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const VALID_CATEGORIES = [
  'PROFILE',
  'BLOG',
  'HOBBY',
  'CERTIFICATE',
  'DOCUMENT',
  'PROJECT',
  'GENERATED',
  'GENERAL',
];

const mediaMetaSchema = z.object({
  category: z.enum(VALID_CATEGORIES).optional(),
  altText: z.string().max(300).optional(),
  caption: z.string().max(1000).optional(),
});

router.get(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const category = req.query.category ? String(req.query.category).toUpperCase() : '';
    const search = req.query.search ? String(req.query.search).trim() : '';

    const assets = await prisma.mediaAsset.findMany({
      where: {
        ...(category && VALID_CATEGORIES.includes(category) ? { category } : {}),
        ...(search
          ? {
              OR: [
                { originalName: { contains: search, mode: 'insensitive' } },
                { altText: { contains: search, mode: 'insensitive' } },
                { caption: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        _count: {
          select: {
            contentBlocks: true,
            personalProfileImgs: true,
            personalHeroImgs: true,
            certificationAssets: true,
            educationDocuments: true,
            projectCovers: true,
            blogFeaturedImages: true,
            hobbyAssets: true,
            skillLogos: true,
            siteOgImages: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = assets.map((asset) => {
      const counts = asset._count;
      const usageCount = Object.values(counts).reduce((sum, n) => sum + n, 0);
      return {
        ...asset,
        usageCount,
      };
    });

    res.json({ success: true, data: formatted });
  })
);

router.post(
  '/upload',
  requireAdmin,
  uploadMediaAsset.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('No file provided', 400);
    }

    const parsedMeta = mediaMetaSchema.parse(req.body || {});
    const category = parsedMeta.category || 'GENERAL';

    const saved = await storageService.saveFile({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      category,
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        fileName: saved.fileName,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        storageKey: saved.storageKey,
        url: saved.url,
        driver: saved.driver,
        category,
        altText: sanitizePlainText(parsedMeta.altText || ''),
        caption: sanitizePlainText(parsedMeta.caption || ''),
      },
    });

    await recordRevision({
      entityType: 'MediaAsset',
      entityId: asset.id,
      action: 'UPLOAD',
      summary: `Uploaded media "${asset.originalName}"`,
      newData: { id: asset.id, url: asset.url, category: asset.category },
      adminId: req.admin.id,
    });

    res.status(201).json({ success: true, data: asset });
  })
);

router.put(
  '/:id',
  requireAdmin,
  uploadMediaAsset.single('file'),
  asyncHandler(async (req, res) => {
    const existing = await prisma.mediaAsset.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Media asset not found', 404);

    const parsedMeta = mediaMetaSchema.parse(req.body || {});
    let filePatch = {};

    if (req.file) {
      const category = parsedMeta.category || existing.category;
      const saved = await storageService.saveFile({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        category,
      });
      await storageService.deleteFile(existing.storageKey);

      filePatch = {
        fileName: saved.fileName,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        storageKey: saved.storageKey,
        url: saved.url,
        driver: saved.driver,
      };
    }

    const updated = await prisma.mediaAsset.update({
      where: { id: req.params.id },
      data: {
        ...filePatch,
        ...(parsedMeta.category ? { category: parsedMeta.category } : {}),
        ...(parsedMeta.altText !== undefined ? { altText: sanitizePlainText(parsedMeta.altText) } : {}),
        ...(parsedMeta.caption !== undefined ? { caption: sanitizePlainText(parsedMeta.caption) } : {}),
      },
    });

    await recordRevision({
      entityType: 'MediaAsset',
      entityId: updated.id,
      action: req.file ? 'REPLACE' : 'UPDATE',
      summary: `Updated media "${updated.originalName}"`,
      previousData: { url: existing.url, altText: existing.altText },
      newData: { url: updated.url, altText: updated.altText },
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.mediaAsset.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Media asset not found', 404);

    await storageService.deleteFile(existing.storageKey);
    await prisma.mediaAsset.delete({ where: { id: req.params.id } });

    await recordRevision({
      entityType: 'MediaAsset',
      entityId: existing.id,
      action: 'DELETE',
      summary: `Deleted media "${existing.originalName}"`,
      previousData: { id: existing.id, url: existing.url },
      adminId: req.admin.id,
    });

    res.json({ success: true, message: 'Media asset deleted' });
  })
);

export default router;
