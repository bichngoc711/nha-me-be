import { PartialType } from '@nestjs/mapped-types';
import { CreateUserBehaviourDto } from './create-user-behaviour.dto.js';

export class UpdateUserBehaviourDto extends PartialType(
  CreateUserBehaviourDto,
) {
  id: number;
}
