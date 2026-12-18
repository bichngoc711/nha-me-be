import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { DiaperingType } from '../child-diary.enum.js';

export class CreateDiaperingRecordDto {
  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  datetime: Date;

  @ApiProperty({ enum: DiaperingType })
  @IsEnum(DiaperingType)
  type: DiaperingType;

  @ApiProperty({ example: '1' })
  @IsString()
  @IsNotEmpty()
  quantity: string;

  @ApiProperty({ example: 'Vàng nhạt' })
  @IsString()
  @IsNotEmpty()
  color: string;

  @ApiProperty({ example: 'Mềm' })
  @IsString()
  @IsNotEmpty()
  structure: string;

  @ApiProperty({ example: 'Không có bất thường' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'child-diary-id' })
  @IsString()
  @IsNotEmpty()
  childDiaryID: string;
}
