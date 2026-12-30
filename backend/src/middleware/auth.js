import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AdminUser } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const COOKIE_NAME = 'seopro_admin_session';

export function signAdminToken(admin) {
  return jwt.sign(
    { sub: admin._id.toString(), role: admin.role, email: admin.email, aud: 'admin' },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'strict' : 'lax',
    path: '/',
  });
}

export const requireAdmin = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.[COOKIE_NAME] ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null);

  if (!token) {
    throw new AppError('Authentication required. Please log in to the admin portal.', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    clearAuthCookie(res);
    throw new AppError('Your session has expired. Please log in again.', 401);
  }

  if (payload.aud && payload.aud !== 'admin') {
    throw new AppError('Access denied. Admin privileges required.', 403);
  }

  const admin = await AdminUser.findById(payload.sub).lean();
  if (!admin || !admin.active) {
    clearAuthCookie(res);
    throw new AppError('Admin account is inactive or no longer exists.', 401);
  }

  req.admin = admin;
  next();
});
