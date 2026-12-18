import { ApiProperty } from '@nestjs/swagger';
import { BloodType, ChildGender } from '../child.enum.js';

export class GetChildDto {
  @ApiProperty()
  ID: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  nickName: string;

  @ApiProperty()
  presentativeImageURL: string;

  @ApiProperty({ type: String, format: 'date-time' })
  birthDate: Date;

  @ApiProperty({ enum: ChildGender })
  gender: ChildGender;

  @ApiProperty({ enum: BloodType })
  bloodType: BloodType;

  @ApiProperty({ type: String, format: 'date-time' })
  EDD: Date;

  @ApiProperty()
  birthWeight: number;

  @ApiProperty()
  userID: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}
