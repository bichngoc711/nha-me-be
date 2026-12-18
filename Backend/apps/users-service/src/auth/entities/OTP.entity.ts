import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { User } from '../../user/entities/user.entity.js';

export enum OTP_Type {
  RESET_PASSWORD = 'reset-password',
  REGISTRATION = 'registration'
}

@Entity()
export class OTP {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 10 })
  code: string;

  @Column({
    type: 'enum',
    enum: OTP_Type,
    enumName: 'OTP_Type'
  })
  type: OTP_Type;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  expiredAt: Date;

  @ManyToOne(() => User)
  user: Relation<User>;

  @Column({ type: 'bigint' })
  userID: string;
}
