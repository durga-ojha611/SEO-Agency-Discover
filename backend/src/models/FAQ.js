import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    page: {
      type: String,
      enum: ['home', 'services', 'locations', 'pricing', 'contact', 'about', 'blog', 'all'],
      default: 'home',
    },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'faqs' }
);

faqSchema.index({ page: 1, active: 1, order: 1 });

export const FAQ = mongoose.model('FAQ', faqSchema);
