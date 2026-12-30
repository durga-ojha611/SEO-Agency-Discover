import mongoose from 'mongoose';

export const LEAD_STATUSES = [
  'new',
  'contacted',
  'qualified',
  'proposal_sent',
  'won',
  'lost',
];

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    website: { type: String, default: '', trim: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    serviceName: { type: String, default: '', trim: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'PricingPlan', default: null },
    planName: { type: String, default: '', trim: true },
    budget: { type: String, default: '', trim: true },
    message: { type: String, default: '', trim: true },
    type: {
      type: String,
      enum: ['seo_audit', 'consultation', 'general', 'custom_quote'],
      default: 'seo_audit',
    },
    source: { type: String, default: 'website', trim: true },
    consent: { type: Boolean, default: true },
    status: { type: String, enum: LEAD_STATUSES, default: 'new' },
    notesCount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'leads' }
);

leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ email: 1, createdAt: -1 });

export const Lead = mongoose.model('Lead', leadSchema);
