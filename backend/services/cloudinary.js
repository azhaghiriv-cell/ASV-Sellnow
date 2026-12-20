import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({ secure: true });

export function isCloudinaryConfigured() {
  return Boolean(process.env.CLOUDINARY_URL);
}

/**
 * Uploads a base64 data URI or remote image URL to Cloudinary and returns the HTTPS URL.
 */
export async function uploadImageToCloudinary(imageData, folder = 'asv-sellnow/devices') {
  if (!isCloudinaryConfigured()) {
    throw new Error('CLOUDINARY_URL is not configured on the server');
  }
  const result = await cloudinary.uploader.upload(imageData, {
    folder,
    resource_type: 'image',
  });
  return result.secure_url;
}
