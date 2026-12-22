import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import {
  clearAdminCookie,
  optionalAdmin,
  requireAdmin,
  setAdminCookie,
  signAdminToken,
} from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, 'New password must be at least 10 characters'),
});

router.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const normalizedEmail = email.trim().toLowerCase();

    const admin = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (!admin) {
      throw new AppError('Invalid email or password', 401);
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      throw new AppError('Invalid email or password', 401);
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signAdminToken(admin);
    setAdminCookie(res, token);

    res.json({
      success: true,
      data: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });
  })
);

router.post('/logout', (req, res) => {
  clearAdminCookie(res);
  res.json({ success: true, message: 'Signed out' });
});

router.get('/session', optionalAdmin, (req, res) => {
  res.json({
    success: true,
    authenticated: Boolean(req.admin),
    data: req.admin || null,
  });
});

router.get(
  '/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: req.admin,
    });
  })
);

router.put(
  '/password',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const admin = await prisma.adminUser.findUnique({
      where: { id: req.admin.id },
    });

    if (!admin) {
      throw new AppError('Administrator account not found', 404);
    }

    const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!valid) {
      throw new AppError('Current password is incorrect', 401);
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { passwordHash },
    });

    res.json({ success: true, message: 'Password updated successfully' });
  })
);

export default router;
