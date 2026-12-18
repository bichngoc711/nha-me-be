import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateFamilyUserDto } from './create-family-user.dto.js';

export class DeleteFamilyUserDto extends PartialType(CreateFamilyUserDto) {
  @ApiProperty()
  familyCreatorID: string;
}
