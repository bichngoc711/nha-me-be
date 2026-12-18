import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateHealthExaminationDto {
  @ApiProperty({ example: 'Khám thai định kỳ' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Kiểm tra sức khỏe tổng quát' })
  @IsString()
  @IsNotEmpty()
  purpose: string;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  scheduledDate: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  @IsDateString()
  examinationDate: Date;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  @IsNotEmpty()
  doctorName: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  @IsNotEmpty()
  medicalContactPhoneNumber: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  reminder: boolean;

  @ApiProperty({ example: 'Bệnh viện phụ sản' })
  @IsString()
  @IsNotEmpty()
  examinationSite: string;

  @ApiProperty({ example: 'Kết quả khám' })
  @IsString()
  @IsNotEmpty()
  result: string;

  @ApiProperty({ example: 'user-id' })
  @IsString()
  @IsNotEmpty()
  userID: string;
}
