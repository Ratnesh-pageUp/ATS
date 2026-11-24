import { IsString, IsEnum, IsBoolean, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmailTemplateType } from '@prisma/client';

export class CreateEmailTemplateDto {
  @ApiProperty({ example: 'Application Received Confirmation' })
  @IsString()
  @MaxLength(150)
  name: string;

  @ApiProperty({ enum: EmailTemplateType, example: EmailTemplateType.APPLICATION_RECEIVED })
  @IsEnum(EmailTemplateType)
  type: EmailTemplateType;

  @ApiProperty({ example: 'Application Received - {{jobTitle}} at {{companyName}}' })
  @IsString()
  @MaxLength(250)
  subject: string;

  @ApiProperty({ example: 'Dear {{candidateName}},\n\nThank you for applying...' })
  @IsString()
  body: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
