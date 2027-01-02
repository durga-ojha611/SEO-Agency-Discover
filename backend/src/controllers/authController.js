import bcrypt from 'bcryptjs';
import { AdminUser } from '../models/index.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { changeEmailSchema, loginSchema } from '../validators/schemas.js';
import { clearAuthCookie, setAuthCookie, signAdminToken } from '../middleware/auth.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const admin = await AdminUser.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!admin || !admin.active) {
    throw new AppError('Invalid email or password.', 401);
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401);
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAdminToken(admin);
  setAuthCookie(res, token);

  res.json({
    success: true,
    data: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatarUrl: admin.avatarUrl,
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      avatarUrl: req.admin.avatarUrl,
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required.', 400);
  }
  if (newPassword.length < 8) {
    throw new AppError('New password must be at least 8 characters long.', 400);
  }
  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from your current password.', 400);
  }

  const admin = await AdminUser.findById(req.admin._id).select('+passwordHash');
  if (!admin) throw new AppError('Admin account not found.', 404);

  const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!valid) {
    throw new AppError('Your current password is incorrect.', 401);
  }

  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();

  const token = signAdminToken(admin);
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Admin password changed successfully.',
  });
});

export const changeEmail = asyncHandler(async (req, res) => {
  const { newEmail, currentPassword } = changeEmailSchema.parse(req.body);

  const admin = await AdminUser.findById(req.admin._id).select('+passwordHash');
  if (!admin) throw new AppError('Admin account not found.', 404);

  const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!valid) {
    throw new AppError('Your current password is incorrect.', 401);
  }

  if (newEmail === admin.email.toLowerCase()) {
    throw new AppError('New email must be different from your current email.', 400);
  }

  const existing = await AdminUser.findOne({ email: newEmail, _id: { $ne: admin._id } }).lean();
  if (existing) {
    throw new AppError('Another admin account already uses this email address.', 409);
  }

  admin.email = newEmail;
  await admin.save();

  const token = signAdminToken(admin);
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Admin login email updated successfully.',
    data: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatarUrl: admin.avatarUrl,
    },
  });
});
