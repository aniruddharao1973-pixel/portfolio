import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { recordRevision } from '../utils/revision.js';

const router = Router();

const seoUpdateSchema = z.object({
  siteTitle: z.string().min(1).max(160).optional(),
  metaDescription: z.string().max(500).optional(),
  ogImageId: z.string().nullable().optional(),
  seoConfig: z.record(z.any()).optional(),
  pages: z
    .array(
      z.object({
        slug: z.string().min(1),
        metaTitle: z.string().max(180),
        metaDescription: z.string().max(500),
      })
    )
    .optional(),
});

router.get(
  '/overview',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const [
      publishedSections,
      totalSections,
      experienceCount,
      skillsCount,
      certificationsCount,
      articlesCount,
      achievementsCount,
      projectsCount,
      hobbiesCount,
      totalEnquiries,
      unreadEnquiries,
      mediaCount,
      recentRevisions,
    ] = await Promise.all([
      prisma.contentSection.count({ where: { status: 'PUBLISHED', isVisible: true } }),
      prisma.contentSection.count(),
      prisma.experience.count({ where: { deletedAt: null } }),
      prisma.skill.count(),
      prisma.certification.count({ where: { deletedAt: null } }),
      prisma.blogPost.count({ where: { deletedAt: null } }),
      prisma.achievement.count({ where: { deletedAt: null } }),
      prisma.project.count({ where: { deletedAt: null } }),
      prisma.hobby.count({ where: { deletedAt: null } }),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: 'UNREAD' } }),
      prisma.mediaAsset.count(),
      prisma.contentRevision.findMany({
        take: 15,
        orderBy: { createdAt: 'desc' },
        include: {
          admin: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        counts: {
          publishedSections,
          totalSections,
          experienceCount,
          skillsCount,
          certificationsCount,
          articlesCount,
          achievementsCount,
          projectsCount,
          hobbiesCount,
          totalEnquiries,
          unreadEnquiries,
          mediaCount,
        },
        recentRevisions,
      },
    });
  })
);

router.get(
  '/revisions',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));

    const [total, items] = await Promise.all([
      prisma.contentRevision.count(),
      prisma.contentRevision.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          admin: { select: { id: true, name: true, email: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  })
);

router.get(
  '/seo',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const [settings, pages] = await Promise.all([
      prisma.siteSettings.findUnique({
        where: { siteKey: 'default' },
        select: {
          siteTitle: true,
          metaDescription: true,
          ogImageId: true,
          ogImage: true,
          seoConfig: true,
        },
      }),
      prisma.sitePage.findMany({
        where: { slug: { not: 'global' } },
        orderBy: { order: 'asc' },
        select: {
          id: true,
          slug: true,
          title: true,
          metaTitle: true,
          metaDescription: true,
          isVisible: true,
        },
      }),
    ]);

    res.json({ success: true, data: { settings, pages } });
  })
);

router.put(
  '/seo',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = seoUpdateSchema.parse(req.body);
    const { pages, ...settingsPatch } = parsed;

    await prisma.$transaction(async (tx) => {
      if (Object.keys(settingsPatch).length > 0) {
        await tx.siteSettings.update({
          where: { siteKey: 'default' },
          data: settingsPatch,
        });
      }
      if (Array.isArray(pages)) {
        for (const page of pages) {
          await tx.sitePage.update({
            where: { slug: page.slug },
            data: {
              metaTitle: page.metaTitle,
              metaDescription: page.metaDescription,
            },
          });
        }
      }
    });

    await recordRevision({
      entityType: 'SEO',
      entityId: 'default',
      action: 'UPDATE',
      summary: 'Updated SEO configuration',
      newData: parsed,
      adminId: req.admin.id,
    });

    res.json({ success: true, message: 'SEO settings updated' });
  })
);

export default router;
