import { ApiProperty } from "@nestjs/swagger";

export class CreateNoteContentDto {
  @ApiProperty()
  ID: string;

  @ApiProperty()
  text: string;

  @ApiProperty()
  noteID: string;
}