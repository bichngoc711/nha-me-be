import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  type Relation,
} from 'typeorm';
import { User } from './user.entity.js';

@Entity()
export class Setting {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'boolean', default: true })
  vaccinationReminder: boolean;

  @Column({ type: 'boolean', default: true })
  scheduledTaskReminder: boolean;

  @Column({ type: 'boolean', default: true })
  applicationNotification: boolean;

  @Column({ type: 'bigint' })
  userID: string;

  @OneToOne(() => User)
  @JoinColumn()
  user: Relation<User>;
}
