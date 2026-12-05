import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import { CloudinaryUploadService } from '../file-upload/cloudinary-upload.service';
import { PrismaModule } from '../prisma/prisma.module';
import { EmailsModule } from '../emails/emails.module';
import { memoryStorage } from 'multer';

@Module({
  imports: [
    PrismaModule,
    EmailsModule,
    MulterModule.register({
      storage: memoryStorage(), // Store in memory, then upload to Cloudinary
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
      fileFilter: (req, file, callback) => {
        const allowedMimes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];
        if (allowedMimes.includes(file.mimetype)) {
          callback(null, true);
        } else {
          callback(new Error('Invalid file type. Only PDF and DOC/DOCX files are allowed.'), false);
        }
      },
    }),
  ],
  controllers: [ApplicationsController],
  providers: [ApplicationsService, CloudinaryUploadService],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
