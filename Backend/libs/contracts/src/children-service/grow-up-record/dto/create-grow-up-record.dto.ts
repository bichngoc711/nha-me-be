import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateGrowUpRecordDto {
  @ApiProperty({ type: String, format: 'date' })
  @IsDateString()
  date: Date;

  @ApiProperty({ example: 75.5 })
  @IsNumber()
  height: number;

  @ApiProperty({ example: 9.2 })
  @IsNumber()
  weight: number;

  @ApiProperty({ example: 45 })
  @IsNumber()
  headCircumference: number;

  @ApiProperty({ example: 'child-id' })
  @IsString()
  @IsNotEmpty()
  childID: string;
}
