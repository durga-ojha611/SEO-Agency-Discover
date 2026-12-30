import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    state: { type: String, default: '', trim: true },
    cities: { type: String, default: '', trim: true },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '/images/local-seo-map.jpg', trim: true },
    highlights: [{ type: String, trim: true }],
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
    },
  },
  { timestamps: true, collection: 'locations' }
);

locationSchema.index({ active: 1, order: 1 });

export const Location = mongoose.model('Location', locationSchema);
