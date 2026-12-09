import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { storageService } from '../config/storage.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadDocument } from '../middleware/upload.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

router.get(
  '/active',
  asyncHandler(async (req, res) => {
    const resume = await prisma.resumeFile.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ success: true, data: resume });
  })
);

router.get(
  '/download',
  asyncHandler(async (req, res) => {
    const resume = await prisma.resumeFile.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: 'desc' },
    });
    if (!resume) {
      throw new AppError('No active resume file is currently available.', 404);
    }

    const { fullPath } = await storageService.readFileStreamInfo(resume.storageKey);
    await prisma.resumeFile.update({
      where: { id: resume.id },
      data: { downloadCount: { increment: 1 } },
    });

    res.download(fullPath, resume.originalName);
  })
);

router.get(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const resumes = await prisma.resumeFile.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    });
    res.json({ success: true, data: resumes });
  })
);

router.post(
  '/upload',
  requireAdmin,
  uploadDocument.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please attach a PDF resume file.', 400);
    }

    const title = sanitizePlainText(req.body?.title || req.file.originalname.replace(/\.pdf$/i, ''));
    const activate = req.body?.isActive !== 'false';

    const saved = await storageService.saveFile({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      category: 'RESUME',
    });

    const created = await prisma.$transaction(async (tx) => {
      if (activate) {
        await tx.resumeFile.updateMany({
          where: { isActive: true },
          data: { isActive: false },
        });
      }
      return tx.resumeFile.create({
        data: {
          title: title || 'Resume',
          fileName: saved.fileName,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          sizeBytes: req.file.size,
          storageKey: saved.storageKey,
          url: saved.url,
          driver: saved.driver,
          isActive: activate,
        },
      });
    });

    await recordRevision({
      entityType: 'ResumeFile',
      entityId: created.id,
      action: 'UPLOAD',
      summary: `Uploaded resume "${created.title}"`,
      newData: { id: created.id, isActive: created.isActive },
      adminId: req.admin.id,
    });

    res.status(201).json({ success: true, data: created });
  })
);

router.patch(
  '/:id/activate',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.resumeFile.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Resume file not found', 404);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.resumeFile.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
      return tx.resumeFile.update({
        where: { id: req.params.id },
        data: { isActive: true },
      });
    });

    await recordRevision({
      entityType: 'ResumeFile',
      entityId: updated.id,
      action: 'ACTIVATE',
      summary: `Activated resume "${updated.title}"`,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.resumeFile.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Resume file not found', 404);

    await storageService.deleteFile(existing.storageKey);
    await prisma.resumeFile.delete({ where: { id: req.params.id } });

    await recordRevision({
      entityType: 'ResumeFile',
      entityId: existing.id,
      action: 'DELETE',
      summary: `Deleted resume "${existing.title}"`,
      adminId: req.admin.id,
    });

    res.json({ success: true, message: 'Resume file deleted' });
  })
);

export default router;
