import mongoose from 'mongoose';

const adminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['superadmin', 'admin', 'editor'], default: 'admin' },
    active: { type: Boolean, default: true },
    avatarUrl: { type: String, default: '' },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, collection: 'adminUsers' }
);

export const AdminUser = mongoose.model('AdminUser', adminUserSchema);
