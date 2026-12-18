import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateNoteDto } from './create-note.dto.js';

export class UpdateNoteDto extends PartialType(CreateNoteDto) {
  @ApiPropertyOptional({ example: 'note-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
