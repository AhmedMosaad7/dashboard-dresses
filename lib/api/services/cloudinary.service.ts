import cloudinary from '@/lib/config/cloudinary';
import { AppError } from '../utils/errors';

export class CloudinaryService {
  async uploadImage(
    fileBuffer: Buffer,
    folder: string = 'dresses'
  ): Promise<string> {
    try {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: 'image',
            transformation: [
              { width: 1000, height: 1000, crop: 'limit' },
              { quality: 'auto:good' },
            ],
          },
          (error, result) => {
            if (error) {
              reject(new AppError('Failed to upload image', 500));
            } else if (result) {
              resolve(result.secure_url);
            }
          }
        );

        uploadStream.end(fileBuffer);
      });
    } catch (error) {
      throw new AppError('Failed to upload image', 500);
    }
  }

  async uploadImages(
    fileBuffers: Buffer[],
    folder: string = 'dresses'
  ): Promise<string[]> {
    const uploadPromises = fileBuffers.map((buffer) => this.uploadImage(buffer, folder));
    return await Promise.all(uploadPromises);
  }

  async deleteImage(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      console.error('Failed to delete image from Cloudinary:', error);
      // Don't throw error, just log it
    }
  }

  extractPublicId(url: string): string | null {
    try {
      const parts = url.split('/');
      const filename = parts[parts.length - 1];
      const publicId = filename.split('.')[0];
      return publicId;
    } catch {
      return null;
    }
  }
}

export const cloudinaryService = new CloudinaryService();













