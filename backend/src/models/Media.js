import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    filename: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    size: { type: Number, default: 0 },
    alt: { type: String, default: '' },
    provider: { type: String, enum: ['local', 'cloudinary', 'external'], default: 'local' },
  },
  { timestamps: true, collection: 'media' }
);

export const Media = mongoose.model('Media', mediaSchema);
