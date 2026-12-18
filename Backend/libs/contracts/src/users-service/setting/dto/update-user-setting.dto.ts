import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateUserSettingDto {
  @ApiPropertyOptional({ example: 'setting-id' })
  @IsString()
  @IsOptional()
  ID?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  vaccinationReminder?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  growUpRecordReminder?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  scheduledTaskReminder?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  newPostEmotionNotification?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  applicationNotification?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  notificationRinging?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  autoSynchronize?: boolean;
}
