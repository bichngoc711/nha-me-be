import { PrimaryColumn, Entity, ManyToOne, type Relation } from 'typeorm';
import { User } from './user.entity.js';
import { Role } from './role.entity.js';

@Entity()
export class UserRole {
  @PrimaryColumn({ type: 'bigint' })
  userID: string;

  @PrimaryColumn({ type: 'bigint' })
  roleID: string;

  @ManyToOne(() => User)
  user: Relation<User>;

  @ManyToOne(() => Role)
  role: Relation<Role>;
}
