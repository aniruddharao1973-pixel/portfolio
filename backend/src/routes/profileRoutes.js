import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const profileUpdateSchema = z.object({
  fullName: z.string().max(120).optional(),
  designation: z.string().min(1).max(160).optional(),
  headline: z.string().max(300).optional(),
  shortBio: z.string().max(2000).optional(),
  longBio: z.string().max(8000).optional(),
  availabilityStatus: z.string().max(200).optional(),
  isAvailable: z.boolean().optional(),
  location: z.string().max(160).optional(),
  email: z.string().max(160).optional(),
  specializations: z.array(z.string().min(1).max(120)).optional(),
  highlights: z
    .array(
      z.object({
        label: z.string().min(1).max(120),
        value: z.string().min(1).max(200),
        note: z.string().max(300).optional(),
      })
    )
    .optional(),
  profileImageId: z.string().nullable().optional(),
  heroImageId: z.string().nullable().optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [profile, activeResume, socialLinks, settings] = await Promise.all([
      prisma.personalInformation.findUnique({
        where: { profileKey: 'primary' },
        include: {
          profileImage: true,
          heroImage: true,
        },
      }),
      prisma.resumeFile.findFirst({
        where: { isActive: true },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.socialLink.findMany({
        where: { isVisible: true },
        orderBy: { order: 'asc' },
      }),
      prisma.siteSettings.findUnique({
        where: { siteKey: 'default' },
        select: {
          siteTitle: true,
          personalName: true,
          designation: true,
          contactEmail: true,
          contactLocation: true,
          githubUsername: true,
          sectionVisibility: true,
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        profile,
        activeResume,
        socialLinks,
        settings,
      },
    });
  })
);

router.put(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = profileUpdateSchema.parse(req.body);
    const existing = await prisma.personalInformation.findUnique({
      where: { profileKey: 'primary' },
    });

    const cleanData = {
      ...(parsed.fullName !== undefined ? { fullName: sanitizePlainText(parsed.fullName) } : {}),
      ...(parsed.designation !== undefined ? { designation: sanitizePlainText(parsed.designation) } : {}),
      ...(parsed.headline !== undefined ? { headline: sanitizePlainText(parsed.headline) } : {}),
      ...(parsed.shortBio !== undefined ? { shortBio: sanitizePlainText(parsed.shortBio) } : {}),
      ...(parsed.longBio !== undefined ? { longBio: sanitizePlainText(parsed.longBio) } : {}),
      ...(parsed.availabilityStatus !== undefined
        ? { availabilityStatus: sanitizePlainText(parsed.availabilityStatus) }
        : {}),
      ...(parsed.isAvailable !== undefined ? { isAvailable: parsed.isAvailable } : {}),
      ...(parsed.location !== undefined ? { location: sanitizePlainText(parsed.location) } : {}),
      ...(parsed.email !== undefined ? { email: sanitizePlainText(parsed.email) } : {}),
      ...(parsed.specializations !== undefined ? { specializations: parsed.specializations } : {}),
      ...(parsed.highlights !== undefined ? { highlights: parsed.highlights } : {}),
      ...(parsed.profileImageId !== undefined ? { profileImageId: parsed.profileImageId } : {}),
      ...(parsed.heroImageId !== undefined ? { heroImageId: parsed.heroImageId } : {}),
    };

    const updated = await prisma.personalInformation.upsert({
      where: { profileKey: 'primary' },
      update: cleanData,
      create: {
        profileKey: 'primary',
        designation: cleanData.designation || 'Data & Full-Stack Engineering Professional',
        ...cleanData,
      },
      include: {
        profileImage: true,
        heroImage: true,
      },
    });

    // Keep SiteSettings summary fields aligned when name/designation/location/email updated
    await prisma.siteSettings.updateMany({
      where: { siteKey: 'default' },
      data: {
        ...(cleanData.fullName !== undefined ? { personalName: cleanData.fullName } : {}),
        ...(cleanData.designation !== undefined ? { designation: cleanData.designation } : {}),
        ...(cleanData.location !== undefined ? { contactLocation: cleanData.location } : {}),
        ...(cleanData.email !== undefined ? { contactEmail: cleanData.email } : {}),
      },
    });

    await recordRevision({
      entityType: 'PersonalInformation',
      entityId: updated.id,
      action: 'UPDATE',
      summary: 'Updated personal profile details',
      previousData: existing,
      newData: updated,
      adminId: req.admin.id,
    });

    res.json({ success: true, data: updated });
  })
);

export default router;
