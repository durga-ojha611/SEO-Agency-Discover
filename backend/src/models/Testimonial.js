import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: '' },
    company: { type: String, required: true, trim: true },
    quote: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    approved: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'testimonials' }
);

testimonialSchema.index({ approved: 1, order: 1 });

export const Testimonial = mongoose.model('Testimonial', testimonialSchema);
