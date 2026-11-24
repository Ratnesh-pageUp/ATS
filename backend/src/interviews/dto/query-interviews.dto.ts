import { IsOptional, IsEnum, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { InterviewStatus } from '@prisma/client';

export class QueryInterviewsDto {
  @ApiPropertyOptional({ enum: InterviewStatus })
  @IsOptional()
  @IsEnum(InterviewStatus)
  status?: InterviewStatus;

  @ApiPropertyOptional({ example: 'clxxx123' })
  @IsOptional()
  @IsString()
  applicationId?: string;

  @ApiPropertyOptional({ enum: ['upcoming', 'today', 'completed', 'all'], default: 'all' })
  @IsOptional()
  @IsString()
  timeframe?: 'upcoming' | 'today' | 'completed' | 'all';

  @ApiPropertyOptional({ example: 'user_123' })
  @IsOptional()
  @IsString()
  interviewerId?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;
}
