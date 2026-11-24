import { IsEmail, IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmailTemplateType } from '@prisma/client';

export class SendTestEmailDto {
  @ApiProperty({ example: 'test@example.com' })
  @IsEmail()
  toEmail: string;

  @ApiProperty({ enum: EmailTemplateType, example: EmailTemplateType.APPLICATION_RECEIVED })
  @IsEnum(EmailTemplateType)
  templateType: EmailTemplateType;

  @ApiPropertyOptional({ example: { candidateName: 'Jane Doe', jobTitle: 'Senior Engineer' } })
  @IsOptional()
  variables?: Record<string, string>;
}
