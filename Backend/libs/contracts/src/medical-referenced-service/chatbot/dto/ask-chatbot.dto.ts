import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class AskChatbotDto {
  @ApiProperty({ example: 'Bé cần lưu ý gì sau khi tiêm phòng?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  question: string;

  @ApiPropertyOptional({ example: 8, description: 'Tuổi của bé (tháng)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(72)
  ageMonths?: number;
}
