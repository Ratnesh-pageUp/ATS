import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InterviewMode, InterviewStatus } from '@prisma/client';

export class CreateInterviewDto {
  @ApiProperty({ example: 'clxxx123' })
  @IsString()
  applicationId: string;

  @ApiProperty({ example: 'Technical Round 1' })
  @IsString()
  @MaxLength(100)
  round: string;

  @ApiPropertyOptional({ example: '2026-11-20T10:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  scheduledDate?: string;

  @ApiPropertyOptional({ example: '2026-11-20T10:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  scheduledTime?: string;

  @ApiPropertyOptional({ example: '2026-11-20T11:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  endTime?: string;

  @ApiPropertyOptional({ enum: InterviewMode, default: InterviewMode.ONLINE })
  @IsOptional()
  @IsEnum(InterviewMode)
  mode?: InterviewMode = InterviewMode.ONLINE;

  @ApiPropertyOptional({ example: 'https://meet.google.com/abc-defg-hij' })
  @IsOptional()
  @IsString()
  meetingUrl?: string;

  @ApiPropertyOptional({ example: 'Conference Room 3B' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ enum: InterviewStatus, default: InterviewStatus.SCHEDULED })
  @IsOptional()
  @IsEnum(InterviewStatus)
  status?: InterviewStatus = InterviewStatus.SCHEDULED;

  @ApiPropertyOptional({ example: 'Focus on React performance and backend architecture' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: ['user_id_1', 'user_id_2'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interviewerIds?: string[];
}
