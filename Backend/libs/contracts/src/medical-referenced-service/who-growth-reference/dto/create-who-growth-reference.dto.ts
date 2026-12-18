import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, Min } from 'class-validator';
import { Gender } from '../../service.enums.js';

export class CreateWhoGrowthReferenceDto {
  @ApiProperty({ example: 12, minimum: 0 })
  @IsInt()
  @Min(0)
  monthOld: number;

  @ApiProperty({ enum: Gender })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: 9.5 })
  @IsNumber()
  standardWeight: number;

  @ApiProperty({ example: 0.5 })
  @IsNumber()
  weight_1SD: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  weight_2SD: number;

  @ApiProperty({ example: 1.5 })
  @IsNumber()
  weight_3SD: number;

  @ApiProperty({ example: -0.5 })
  @IsNumber()
  weight_minus1SD: number;

  @ApiProperty({ example: -1 })
  @IsNumber()
  weight_minus2SD: number;

  @ApiProperty({ example: -1.5 })
  @IsNumber()
  weight_minus3SD: number;

  @ApiProperty({ example: 75 })
  @IsNumber()
  standardHeight: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  height_1SD: number;

  @ApiProperty({ example: 3 })
  @IsNumber()
  height_2SD: number;

  @ApiProperty({ example: 4 })
  @IsNumber()
  height_3SD: number;

  @ApiProperty({ example: -2 })
  @IsNumber()
  height_minus1SD: number;

  @ApiProperty({ example: -3 })
  @IsNumber()
  height_minus2SD: number;

  @ApiProperty({ example: -4 })
  @IsNumber()
  height_minus3SD: number;
}
