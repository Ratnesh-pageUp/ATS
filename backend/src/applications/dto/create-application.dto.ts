import { IsString, IsEmail, IsNumber, IsUrl, IsOptional, Min, Max, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateApplicationDto {
  @ApiProperty({ example: 'clxxx123' })
  @IsString()
  jobPositionId: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MaxLength(200)
  candidateName: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail()
  candidateEmail: string;

  @ApiProperty({ example: '+1234567890' })
  @IsString()
  @MaxLength(20)
  candidatePhone: string;

  @ApiPropertyOptional({ example: 'https://portfolio.example.com' })
  @IsOptional()
  @IsUrl()
  portfolioUrl?: string;

  @ApiProperty({ example: 5, description: 'Years of experience' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(50)
  yearsExperience: number;
}
