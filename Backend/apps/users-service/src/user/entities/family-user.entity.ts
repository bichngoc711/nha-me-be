import {
  Entity,
  ManyToOne,
  type Relation,
  PrimaryColumn,
  Column,
} from 'typeorm';
import { User } from './user.entity.js';
import { Family } from './family.entity.js';
import { FAMILY_MEMBER_ROLE } from '@app/contracts/users-service/users-service.enum.js';

@Entity()
export class FamilyUser {
  @PrimaryColumn({ type: 'bigint' })
  userID: string;

  @PrimaryColumn({ type: 'bigint' })
  familyID: string;

  @Column({
    type: 'enum',
    enum: FAMILY_MEMBER_ROLE,
    enumName: 'family member role',
  })
  familyMemberRole: FAMILY_MEMBER_ROLE;

  @ManyToOne(() => User)
  user: Relation<User>;

  @ManyToOne(() => Family)
  family: Relation<Family>;
}
