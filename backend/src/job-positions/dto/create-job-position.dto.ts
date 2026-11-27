import { IsString, IsOptional, IsEnum, IsInt, Min, MaxLength, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JobPositionStatus } from '@prisma/client';

export class CreateJobPositionDto {
  @ApiProperty({ example: 'Senior Software Engineer' })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ example: 'Engineering' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @ApiPropertyOptional({ example: 'Remote / San Francisco' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @ApiPropertyOptional({ example: 'Full-time' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  type?: string;

  @ApiPropertyOptional({ example: 'We are looking for an experienced software engineer...' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '5+ years of experience with Node.js...' })
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiPropertyOptional({ enum: JobPositionStatus, default: JobPositionStatus.DRAFT })
  @IsOptional()
  @IsEnum(JobPositionStatus)
  status?: JobPositionStatus;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isUnlisted?: boolean;

  @ApiPropertyOptional({ example: 2, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  openings?: number;
}
