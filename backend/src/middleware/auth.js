import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

export const ADMIN_COOKIE_NAME = 'portfolio_admin_token';

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function setAdminCookie(res, token) {
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAdminCookie(res) {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  });
}

async function resolveAdminFromRequest(req) {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (!decoded?.sub) return null;
    const admin = await prisma.adminUser.findUnique({
      where: { id: decoded.sub },
      select: { id: true, email: true, name: true, role: true, lastLoginAt: true },
    });
    return admin;
  } catch {
    return null;
  }
}

export async function requireAdmin(req, res, next) {
  try {
    const admin = await resolveAdminFromRequest(req);
    if (!admin) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please sign in as administrator.',
      });
    }
    req.admin = admin;
    return next();
  } catch (error) {
    return next(error);
  }
}

export async function optionalAdmin(req, res, next) {
  try {
    req.admin = await resolveAdminFromRequest(req);
    return next();
  } catch {
    req.admin = null;
    return next();
  }
}
