import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  type Relation,
  JoinColumn,
  OneToOne,
  Unique,
} from 'typeorm';
import { ScheduledTask } from './scheduled-task.entity.js';

@Entity()
@Unique(['userID', 'scheduledTaskID'])
export class OutboxNotitication {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 100 })
  notificationContent: string;

  @Column({ type: 'boolean', default: false })
  isSend: boolean;

  @Column({ type: 'bigint' })
  userID: string;

  @Column({ type: 'bigint' })
  scheduledTaskID: string;

  @OneToOne(() => ScheduledTask)
  @JoinColumn()
  scheduledTask: Relation<ScheduledTask>;
}
