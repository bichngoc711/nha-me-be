import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UserRole } from './user-role.entity.js';
import { RoleType } from '@app/contracts/users-service/users-service.enum.js';

@Entity()
export class Role {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'enum', enum: RoleType, enumName: 'RoleType' })
  role: RoleType;

  @OneToMany(() => UserRole, (UserRole) => UserRole.role)
  userRoles: UserRole[];
}
