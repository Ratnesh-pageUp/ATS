import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ example: 'NewSecretPassword123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  newPassword: string;
}
