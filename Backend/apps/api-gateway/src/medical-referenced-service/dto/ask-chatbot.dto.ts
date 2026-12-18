import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class AskChatbotDto {
  @ApiProperty({ example: 'Bé 6 tháng có thể bắt đầu ăn dặm chưa?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  question: string;

  @ApiPropertyOptional({ example: 6, minimum: 0, maximum: 72, description: 'Tuổi của bé tính theo tháng' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(72)
  ageMonths?: number;
}
