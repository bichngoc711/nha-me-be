import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { User } from './user.entity.js';
import { ContactAccountType } from '@app/contracts/users-service/users-service.enum.js';

@Entity()
export class ContactAccount {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({
    type: 'enum',
    enum: ContactAccountType,
    enumName: 'ContactAccount',
    default: ContactAccountType.FACEBOOK,
  })
  type: ContactAccountType;

  @Column({ type: 'varchar', length: '30' })
  publicName: string;

  @Column({ type: 'varchar', length: 30 })
  username: string;

  @Column({ type: 'boolean', default: true })
  isPublic: boolean;

  @Column({ type: 'varchar', length: 60 })
  link: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User)
  user: Relation<User>;

  @Column({ type: 'bigint' })
  userID: string;
}
