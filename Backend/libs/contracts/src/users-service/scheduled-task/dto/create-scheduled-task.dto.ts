import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import { TaskStatus, TaskType, Target } from '../../users-service.enum.js';

export class CreateScheduledTaskDto {
  @ApiProperty({ example: 'Cho bé uống thuốc' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ enum: TaskType })
  @IsEnum(TaskType)
  type: TaskType;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  datetime: Date;

  @ApiProperty({ example: 'Nội dung công việc' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ enum: TaskStatus })
  @IsEnum(TaskStatus)
  status: TaskStatus;

  @ApiProperty({ enum: Target })
  @IsEnum(Target)
  target: Target;

  @ApiProperty({ example: false })
  @IsBoolean()
  isPublic: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  alarming: boolean;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  dayID: string;
}
