import mongoose from 'mongoose';

const pageSectionSchema = new mongoose.Schema(
  {
    key: { type: String, trim: true },
    type: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    enabled: { type: Boolean, default: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const pageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    sections: { type: [pageSectionSchema], default: [] },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      canonicalUrl: { type: String, default: '' },
      ogImage: { type: String, default: '' },
    },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
  },
  { timestamps: true, collection: 'pages' }
);

export const Page = mongoose.model('Page', pageSchema);
