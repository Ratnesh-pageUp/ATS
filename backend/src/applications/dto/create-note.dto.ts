import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateNoteDto {
  @ApiProperty({ example: 'Candidate shows strong experience in React and Node.js.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content: string;
}
