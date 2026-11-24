import { IsInt, Min, Max, IsEnum, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FeedbackRecommendation } from '@prisma/client';

export class SubmitFeedbackDto {
  @ApiProperty({ example: 4, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  technicalRating: number;

  @ApiProperty({ example: 4, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  communicationRating: number;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  problemSolvingRating: number;

  @ApiProperty({ example: 4, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  overallRating: number;

  @ApiPropertyOptional({ example: 'Strong JavaScript fundamentals and clean architecture thoughts.' })
  @IsOptional()
  @IsString()
  strengths?: string;

  @ApiPropertyOptional({ example: 'Could improve on database indexing and query optimization.' })
  @IsOptional()
  @IsString()
  improvements?: string;

  @ApiPropertyOptional({ example: 'Great culture fit, highly motivated.' })
  @IsOptional()
  @IsString()
  generalFeedback?: string;

  @ApiProperty({ enum: FeedbackRecommendation, default: FeedbackRecommendation.RECOMMENDED })
  @IsEnum(FeedbackRecommendation)
  recommendation: FeedbackRecommendation;
}
