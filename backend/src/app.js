import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import fs from 'fs';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import pageRoutes from './routes/pageRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import experienceRoutes from './routes/experienceRoutes.js';
import skillsRoutes from './routes/skillsRoutes.js';
import educationRoutes from './routes/educationRoutes.js';
import certificationRoutes from './routes/certificationRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import hobbyRoutes from './routes/hobbyRoutes.js';
import socialRoutes from './routes/socialRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import githubRoutes from './routes/githubRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import seoRoutes from './routes/seoRoutes.js';

fs.mkdirSync(env.localUploadDir, { recursive: true });

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = [
    ...env.frontendUrl
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ];

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
          return callback(null, true);
        }
        return callback(new Error(`CORS blocked origin: ${origin}`));
      },
      credentials: true,
    })
  );

  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  app.use('/uploads', express.static(env.localUploadDir));
  app.use('/', seoRoutes);

  app.use('/api', apiLimiter);

  app.get('/api/health', async (req, res, next) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        success: true,
        status: 'ok',
        database: 'connected',
        storageDriver: env.storageDriver,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/pages', pageRoutes);
  app.use('/api/content', contentRoutes);
  app.use('/api/experience', experienceRoutes);
  app.use('/api/skills', skillsRoutes);
  app.use('/api/education', educationRoutes);
  app.use('/api/certifications', certificationRoutes);
  app.use('/api/achievements', achievementRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/blog', blogRoutes);
  app.use('/api/hobbies', hobbyRoutes);
  app.use('/api/social-links', socialRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api/resume', resumeRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/github', githubRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
