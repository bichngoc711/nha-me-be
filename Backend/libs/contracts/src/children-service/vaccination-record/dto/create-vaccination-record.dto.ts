import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { VaccinationRecordStatus } from '../vaccination-record.enum.js';

export class CreateVaccinationRecordDto {
  @ApiProperty({ example: 'Vắc-xin viêm gan B' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Phòng bệnh viêm gan B' })
  @IsString()
  purpose: string;

  @ApiProperty({ enum: VaccinationRecordStatus })
  @IsEnum(VaccinationRecordStatus)
  @IsOptional()
  status: VaccinationRecordStatus;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  @IsOptional()
  vaccinatorName: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  @IsOptional()
  medicalContactPhoneNumber: string;

  @ApiProperty({ example: 'Ghi chú tiêm chủng' })
  @IsString()
  @IsOptional()
  note: string;

  @ApiProperty({ example: 'child-id' })
  @IsString()
  @IsNotEmpty()
  childID: string;
}
