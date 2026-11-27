import {
  IsString,
  IsEmail,
  IsNumber,
  IsOptional,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDirectApplicationDto {
  @ApiProperty({ example: 'Alex Smith' })
  @IsString()
  @MaxLength(100)
  candidateName: string;

  @ApiProperty({ example: 'alex.smith@example.com' })
  @IsEmail()
  candidateEmail: string;

  @ApiProperty({ example: '+1 555-0144' })
  @IsString()
  @MaxLength(20)
  candidatePhone: string;

  @ApiProperty({ example: 4.5 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  yearsExperience: number;

  @ApiPropertyOptional({ example: 'https://github.com/alexsmith' })
  @IsOptional()
  @IsString()
  portfolioUrl?: string;

  @ApiPropertyOptional({ example: 'Existing job position ID if choosing existing' })
  @IsOptional()
  @IsString()
  jobPositionId?: string;

  @ApiPropertyOptional({ example: 'Confidential Staff Architect' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  unlistedJobTitle?: string;

  @ApiPropertyOptional({ example: 'Engineering' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  unlistedDepartment?: string;

  @ApiPropertyOptional({ example: 'Direct candidate sourced via referral' })
  @IsOptional()
  @IsString()
  notes?: string;
}
