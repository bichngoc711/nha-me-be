import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToOne,
  type Relation,
  Unique,
} from 'typeorm';
import { User } from '../../user/entities/user.entity.js';
import { ScheduledTask } from './scheduled-task.entity.js';

@Entity()
@Unique(['date', 'userID'])
export class Day {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'bigint' })
  userID: string;

  @ManyToOne(() => User)
  user: Relation<User>;

  @OneToMany(() => ScheduledTask, (ScheduledTask) => ScheduledTask.day)
  scheduledTasks: Relation<ScheduledTask>[];
}
