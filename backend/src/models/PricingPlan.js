import mongoose from 'mongoose';

const comparisonItemSchema = new mongoose.Schema(
  {
    feature: { type: String, required: true },
    value: { type: String, required: true }, // e.g. 'true', 'false', 'Monthly', 'Bi-weekly'
  },
  { _id: false }
);

const pricingPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    price: { type: Number, default: null }, // null = Custom Quote
    currency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    billingPeriod: { type: String, default: '/ month' },
    customLabel: { type: String, default: 'Custom Quote' },
    features: { type: [String], default: [] },
    comparison: { type: [comparisonItemSchema], default: [] },
    ctaLabel: { type: String, default: 'Choose Plan' },
    badge: { type: String, default: '' },
    highlighted: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true, collection: 'pricingPlans' }
);

pricingPlanSchema.index({ status: 1, order: 1 });

export const PricingPlan = mongoose.model('PricingPlan', pricingPlanSchema);
