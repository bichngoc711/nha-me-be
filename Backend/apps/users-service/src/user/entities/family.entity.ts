import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  type Relation,
} from 'typeorm';
import { FamilyUser } from './family-user.entity.js';

@Entity()
export class Family {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 30 })
  name: string;

  @OneToMany(() => FamilyUser, (FamilyUser) => FamilyUser.family)
  familyUsers: Relation<FamilyUser>[];
}
