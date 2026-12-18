import { ApiProperty } from '@nestjs/swagger';

export class ChangeFamilyCreatorDto {
  @ApiProperty()
  familyID: string;

  @ApiProperty()
  userID: string;

  @ApiProperty()
  memberID: string;
}
