import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

router.get(
  '/sitemap.xml',
  asyncHandler(async (req, res) => {
    const baseUrl = env.siteUrl.replace(/\/+$/, '');

    const [pages, projects, posts] = await Promise.all([
      prisma.sitePage.findMany({
        where: { status: 'PUBLISHED', isVisible: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.project.findMany({
        where: { status: 'PUBLISHED', deletedAt: null },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { status: 'PUBLISHED', deletedAt: null },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const urls = [];
    for (const page of pages) {
      const path = page.slug === 'home' ? '/' : `/${page.slug}`;
      urls.push({
        loc: `${baseUrl}${path}`,
        lastmod: page.updatedAt.toISOString(),
      });
    }
    for (const proj of projects) {
      urls.push({
        loc: `${baseUrl}/projects/${proj.slug}`,
        lastmod: proj.updatedAt.toISOString(),
      });
    }
    for (const post of posts) {
      urls.push({
        loc: `${baseUrl}/blog/${post.slug}`,
        lastmod: post.updatedAt.toISOString(),
      });
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${escapeXml(u.lastmod)}</lastmod></url>`
      ),
      '</urlset>',
    ].join('\n');

    res.type('application/xml').send(xml);
  })
);

router.get(
  '/robots.txt',
  asyncHandler(async (req, res) => {
    const settings = await prisma.siteSettings.findUnique({
      where: { siteKey: 'default' },
      select: { seoConfig: true },
    });
    const allowIndex = settings?.seoConfig?.robotsIndex !== false;
    const baseUrl = env.siteUrl.replace(/\/+$/, '');

    const lines = allowIndex
      ? [
          'User-agent: *',
          'Allow: /',
          'Disallow: /admin',
          'Disallow: /api/admin',
          `Sitemap: ${baseUrl}/sitemap.xml`,
        ]
      : ['User-agent: *', 'Disallow: /'];

    res.type('text/plain').send(lines.join('\n'));
  })
);

export default router;
