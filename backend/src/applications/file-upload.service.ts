import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class FileUploadService {
  private readonly uploadDir: string;

  constructor(private configService: ConfigService) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR', './uploads/resumes');
  }

  async saveFile(file: Express.Multer.File): Promise<{
    fileName: string;
    originalName: string;
    fileSize: number;
    mimeType: string;
    storageKey: string;
    storageUrl: string;
  }> {
    // Ensure upload directory exists
    await fs.mkdir(this.uploadDir, { recursive: true });

    const fileName = file.filename;
    const storageKey = path.join('resumes', fileName);
    const storageUrl = `/uploads/${storageKey}`;

    return {
      fileName,
      originalName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      storageKey,
      storageUrl,
    };
  }

  async deleteFile(storageKey: string): Promise<void> {
    try {
      const filePath = path.join(this.uploadDir, '..', storageKey);
      await fs.unlink(filePath);
    } catch (error) {
      console.error(`Failed to delete file ${storageKey}:`, error);
    }
  }

  async getFileUrl(storageKey: string): Promise<string> {
    // For now, return a simple URL path
    // In production, this would generate a signed S3 URL
    return `/uploads/${storageKey}`;
  }
}
