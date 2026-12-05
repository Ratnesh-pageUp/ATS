import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class CloudinaryUploadService {
  constructor(private configService: ConfigService) {
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
  }

  async uploadResume(
    file: Express.Multer.File,
  ): Promise<{
    fileName: string;
    originalName: string;
    fileSize: number;
    mimeType: string;
    storageKey: string;
    storageUrl: string;
  }> {
    try {
      // Upload to Cloudinary
      const result: UploadApiResponse = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'ats/resumes',
            resource_type: 'raw',
            public_id: `resume_${Date.now()}_${Math.random()
              .toString(36)
              .substring(2, 9)}`,
            format: this.getFileExtension(file.originalname),
          },
          (error, result) => {
            if (error) reject(error);
            else if (result) resolve(result);
            else reject(new Error('Cloudinary upload failed - no result returned'));
          },
        );

        // Convert buffer to stream and upload
        uploadStream.end(file.buffer);
      });

      return {
        fileName: result.public_id,
        originalName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        storageKey: result.public_id,
        storageUrl: result.secure_url,
      };
    } catch (error: any) {
      throw new Error(`Failed to upload resume to Cloudinary: ${error.message}`);
    }
  }

  async deleteResume(storageKey: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(storageKey, {
        resource_type: 'raw',
      });
    } catch (error: any) {
      console.error(`Failed to delete file from Cloudinary: ${error.message}`);
      // Don't throw - failing to delete shouldn't break the app
    }
  }

  async getResumeUrl(storageKey: string): Promise<string> {
    // Return Cloudinary URL
    return cloudinary.url(storageKey, {
      resource_type: 'raw',
      secure: true,
    });
  }

  private getFileExtension(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    return ext || 'pdf'; // Default to pdf if no extension
  }
}