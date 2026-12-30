import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Search' },
    imageUrl: { type: String, default: '' },
    imageAlt: { type: String, default: '' },
    challenges: { type: [String], default: [] },
    features: { type: [String], default: [] },
    deliverables: { type: [String], default: [] },
    processSteps: {
      type: [{ title: String, description: String }],
      default: [],
    },
    ctaLabel: { type: String, default: 'Request Service Consultation' },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published' },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
    },
  },
  { timestamps: true, collection: 'services' }
);

serviceSchema.index({ status: 1, featured: 1, order: 1 });

export const Service = mongoose.model('Service', serviceSchema);
