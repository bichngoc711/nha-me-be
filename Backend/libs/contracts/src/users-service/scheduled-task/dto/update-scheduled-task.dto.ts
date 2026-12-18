import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { CreateScheduledTaskDto } from './create-scheduled-task.dto.js';

export class UpdateScheduledTaskDto extends PartialType(
  CreateScheduledTaskDto,
) {
  @ApiPropertyOptional({ example: 'scheduled-task-id' })
  @IsString()
  @IsOptional()
  ID?: string;
}
