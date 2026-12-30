import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs/promises';
import { env, hasCloudinary } from '../config/env.js';

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

export async function persistUploadedFile(file, resourceType = 'image') {
  if (hasCloudinary) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'seo-agency',
      resource_type: resourceType,
    });
    await fs.unlink(file.path).catch(() => {});
    return {
      url: result.secure_url,
      publicId: result.public_id,
      filename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      provider: 'cloudinary',
    };
  }

  return {
    url: `/uploads/${file.filename}`,
    publicId: file.filename,
    filename: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    provider: 'local',
  };
}
