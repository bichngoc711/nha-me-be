import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ConfirmSignUpDto {
  @ApiProperty()
  @IsString()
  userID!: string;

  @ApiProperty()
  @IsString()
  code!: string;
}
