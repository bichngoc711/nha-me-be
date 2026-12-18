import { ApiProperty } from '@nestjs/swagger';
import { MinLength, MaxLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty()
  @MinLength(12)
  @MaxLength(128)
  currentPassword: string;

  @ApiProperty()
  @MinLength(12)
  @MaxLength(128)
  newPassword: string;
}
