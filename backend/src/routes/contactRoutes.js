import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { sanitizePlainText } from '../utils/sanitize.js';

const router = Router();

const contactSubmitSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  subject: z.string().trim().min(3, 'Please provide a subject').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
  website: z.string().optional(), // Honeypot spam trap
});

const statusUpdateSchema = z.object({
  status: z.enum(['UNREAD', 'READ', 'ARCHIVED']),
});

router.post(
  '/',
  contactLimiter,
  asyncHandler(async (req, res) => {
    const parsed = contactSubmitSchema.parse(req.body);

    // Honeypot check: bots often fill hidden `website` field
    if (parsed.website && parsed.website.trim().length > 0) {
      throw new AppError('Invalid form submission', 400);
    }

    const created = await prisma.contactMessage.create({
      data: {
        name: sanitizePlainText(parsed.name),
        email: sanitizePlainText(parsed.email),
        subject: sanitizePlainText(parsed.subject),
        message: sanitizePlainText(parsed.message),
        status: 'UNREAD',
        ipAddress: req.ip || null,
        userAgent: req.get('user-agent')?.slice(0, 300) || null,
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Your enquiry has been received.',
      data: created,
    });
  })
);

router.get(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const status = req.query.status ? String(req.query.status).toUpperCase() : '';
    const search = req.query.search ? String(req.query.search).trim() : '';

    const messages = await prisma.contactMessage.findMany({
      where: {
        ...(status && ['UNREAD', 'READ', 'ARCHIVED'].includes(status) ? { status } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { subject: { contains: search, mode: 'insensitive' } },
                { message: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: messages });
  })
);

router.patch(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { status } = statusUpdateSchema.parse(req.body);
    const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Enquiry not found', 404);

    const updated = await prisma.contactMessage.update({
      where: { id: req.params.id },
      data: { status },
    });

    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Enquiry not found', 404);

    await prisma.contactMessage.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Enquiry deleted' });
  })
);

export default router;
