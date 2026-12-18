import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateChildDiaryDto {
  @ApiProperty({ example: 'Nhật ký ngày hôm nay' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'child-id' })
  @IsString()
  @IsNotEmpty()
  childID: string;
}
