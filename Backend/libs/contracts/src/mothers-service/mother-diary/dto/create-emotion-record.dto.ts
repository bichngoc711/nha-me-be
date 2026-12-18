import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateEmotionRecordDto {
  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  datetime: Date;

  @ApiProperty({ example: 'Vui vẻ' })
  @IsString()
  @IsNotEmpty()
  emotion: string;

  @ApiProperty({ example: 5, minimum: 1, maximum: 10 })
  @IsNumber()
  energyLevel: number;

  @ApiProperty({ example: 'mother-diary-id' })
  @IsString()
  @IsNotEmpty()
  motherDiaryID: string;
}
