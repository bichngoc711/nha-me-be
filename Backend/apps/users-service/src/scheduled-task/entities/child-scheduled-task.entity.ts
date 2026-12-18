import { Entity, PrimaryColumn, ManyToOne, type Relation } from 'typeorm';
import { ScheduledTask } from './scheduled-task.entity.js';

@Entity()
export class ChildScheduledTask {
  @PrimaryColumn({ type: 'bigint' })
  childID: string;

  @PrimaryColumn({ type: 'bigint' })
  scheduledTaskID: string;

  @ManyToOne(() => ScheduledTask)
  scheduledTask: Relation<ScheduledTask>;
}
