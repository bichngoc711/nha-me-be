import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { CreateMomentImageDto } from './create-moment-image.dto.js';
import { Type } from '@nestjs/class-transformer';

export class CreateDailyMomentDto {
  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  datetime: Date;

  @ApiProperty({ example: 'Lần đầu biết đi' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Mô tả khoảnh khắc' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'child-diary-id' })
  @IsString()
  @IsNotEmpty()
  childDiaryID: string;

  @ApiProperty({ type: [CreateMomentImageDto] })
  @IsArray()
  @IsOptional()
  @Type(() => CreateMomentImageDto)
  listCreateMomentImageDto?: CreateMomentImageDto[];
}
