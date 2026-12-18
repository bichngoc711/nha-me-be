import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateProfileImageDto {
  @ApiProperty({ example: 'user-id' })
  @IsString()
  @IsNotEmpty()
  userID: string;

  @ApiProperty({ example: 'https://example.com/profile.jpg' })
  @IsString()
  @IsNotEmpty()
  URL: string;
}
