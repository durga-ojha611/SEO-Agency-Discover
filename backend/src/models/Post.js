import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    content: { type: String, required: true, default: '' },
    coverImage: { type: String, default: '' },
    coverAlt: { type: String, default: '' },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    author: { type: String, default: 'SEO Editorial Team' },
    readingTime: { type: String, default: '5 min read' },
    featured: { type: Boolean, default: false },
    popular: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
    },
  },
  { timestamps: true, collection: 'posts' }
);

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ title: 'text', excerpt: 'text' });

export const Post = mongoose.model('Post', postSchema);
