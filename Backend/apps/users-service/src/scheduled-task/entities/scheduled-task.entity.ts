import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { ChildScheduledTask } from './child-scheduled-task.entity.js';
import { Day } from './day.entity.js';
import {
  TaskStatus,
  TaskType,
  Target,
} from '@app/contracts/users-service/users-service.enum.js';
import { OutboxNotitication } from './outbox-notification.entity.js';

export { TaskStatus, TaskType, Target };

@Entity()
export class ScheduledTask {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 20 })
  title: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({ type: 'varchar', length: 100 })
  content: string;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    enumName: 'TaskStatus'
  })
  status: TaskStatus;

  @Column({
    type: 'enum',
    enum: Target,
    enumName: 'Target'
  })
  target: Target;

  @Column({ type: 'boolean', default: false })
  isPublic: boolean;

  @Column({ type: 'boolean', default: false })
  reminded: boolean;

  @Column({ type: 'boolean', default: true })
  alarming: boolean;

  @Column({ type: 'bigint' })
  dayID: string;

  @OneToMany(
    () => ChildScheduledTask,
    (ChildScheduledTask) => ChildScheduledTask.scheduledTask,
  )
  childScheduledTasks: Relation<ChildScheduledTask>[];

  @ManyToOne(() => Day)
  day: Relation<Day>;

  @OneToMany(
    () => OutboxNotitication,
    (outbox) => outbox.scheduledTask
  )
  outboxNotifications: Relation<OutboxNotitication>[];
}
