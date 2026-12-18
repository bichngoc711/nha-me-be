import { ApiProperty } from '@nestjs/swagger';
import { FAMILY_MEMBER_ROLE } from '../../users-service.enum.js';

export class CreateFamilyUserDto {
  @ApiProperty()
  familyID: string;

  @ApiProperty()
  userID: string;

  @ApiProperty({ enum: FAMILY_MEMBER_ROLE })
  familyMemberRole: FAMILY_MEMBER_ROLE;
}
