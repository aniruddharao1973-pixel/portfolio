import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { clearGitHubCache, getGitHubActivity } from '../services/githubService.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const settings = await prisma.siteSettings.findUnique({
      where: { siteKey: 'default' },
      select: { githubUsername: true },
    });

    const username = settings?.githubUsername?.trim() || '';
    if (!username) {
      return res.json({
        success: true,
        data: {
          configured: false,
          username: '',
          profile: null,
          repositories: [],
          featuredRepositories: [],
          languageDistribution: [],
          recentActivity: [],
        },
      });
    }

    try {
      const activity = await getGitHubActivity(username);
      return res.json({ success: true, data: activity });
    } catch (error) {
      return res.json({
        success: true,
        data: {
          configured: true,
          username,
          error: error.message || 'Unable to fetch GitHub activity right now.',
          profile: null,
          repositories: [],
          featuredRepositories: [],
          languageDistribution: [],
          recentActivity: [],
        },
      });
    }
  })
);

router.post(
  '/refresh',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const settings = await prisma.siteSettings.findUnique({
      where: { siteKey: 'default' },
      select: { githubUsername: true },
    });
    clearGitHubCache(settings?.githubUsername);
    const activity = await getGitHubActivity(settings?.githubUsername || '');
    res.json({ success: true, data: activity });
  })
);

export default router;
