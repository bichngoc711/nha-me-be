import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { ChildDiary } from './child-diary.entity.js';

@Entity()
export class SleepingRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({ type: 'varchar', length: 30 })
  description: string;

  @Column({ type: 'timestamp' })
  startTime: Date;

  @Column({ type: 'timestamp' })
  endTime: Date;

  @Column({ type: 'bigint' })
  childDiaryID: string;

  @ManyToOne(() => ChildDiary)
  childDiary: Relation<ChildDiary>;
}
