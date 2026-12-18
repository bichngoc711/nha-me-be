import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import { NoteType } from '../../users-service.enum.js';

export class CreateNoteDto {
  @ApiProperty({ enum: NoteType })
  @IsEnum(NoteType)
  type: NoteType;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  datetime: Date;

  @ApiProperty({ example: 'user-id' })
  @IsString()
  @IsNotEmpty()
  userID: string;
}
