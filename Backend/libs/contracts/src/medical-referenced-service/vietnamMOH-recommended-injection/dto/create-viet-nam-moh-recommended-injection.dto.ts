import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateVietNamMohRecommendedInjectionDto {
  @ApiProperty({ example: 'Vắc-xin viêm gan B' })
  @IsString()
  @IsNotEmpty()
  injectionName: string;

  @ApiProperty({ example: 'Phòng bệnh viêm gan B' })
  @IsString()
  @IsNotEmpty()
  purpose: string;

  @ApiProperty({ example: 0, minimum: 0 })
  @IsInt()
  @Min(0)
  recommendedMonthOldBegin: number;

  @ApiProperty({ example: 1, minimum: 0 })
  @IsInt()
  @Min(0)
  recommededMonthOldEnd: number;
}
