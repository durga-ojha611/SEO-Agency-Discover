import mongoose from 'mongoose';

const locationServicePageSchema = new mongoose.Schema(
  {
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Location', default: null },
    serviceSlug: { type: String, required: true, lowercase: true, trim: true },
    locationSlug: { type: String, required: true, lowercase: true, trim: true },
    heroTitle: { type: String, default: '', trim: true },
    heroHighlight: { type: String, default: '', trim: true },
    heroDescription: { type: String, default: '', trim: true },
    overviewEyebrow: { type: String, default: '', trim: true },
    overviewHeading: { type: String, default: '', trim: true },
    overviewParagraph1: { type: String, default: '', trim: true },
    overviewParagraph2: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
    features: [{ type: String, trim: true }],
    highlights: [{ type: String, trim: true }],
    challenges: [{ type: String, trim: true }],
    deliverables: [{ type: String, trim: true }],
    ctaHeading: { type: String, default: '', trim: true },
    ctaDescription: { type: String, default: '', trim: true },
    seo: {
      metaTitle: { type: String, default: '', trim: true },
      metaDescription: { type: String, default: '', trim: true },
    },
  },
  { timestamps: true, collection: 'location_service_pages' }
);

locationServicePageSchema.index({ serviceSlug: 1, locationSlug: 1 }, { unique: true });

export const LocationServicePage = mongoose.model('LocationServicePage', locationServicePageSchema);
