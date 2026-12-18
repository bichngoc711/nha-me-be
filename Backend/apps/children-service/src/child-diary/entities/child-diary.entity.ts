import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  JoinColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { DailyMoment } from './daily-moment.entity.js';
import { EatingRecord } from './eating-record.entity.js';
import { SleepingRecord } from './sleeping-record.entity.js';
import { DiaperingRecord } from './diapering-record.entity.js';
import { Child } from '../../child/entities/child.entity.js';

@Entity()
export class ChildDiary {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 20 })
  title: string;

  @Column({type: 'timestamp'})
  datetime: Date;
  
  @Column({ type: 'bigint' })
  childID: string;

  @OneToMany(() => DailyMoment, (DailyMoment) => DailyMoment.childDiary)
  dailyMoments: Relation<DailyMoment>[];

  @OneToMany(() => EatingRecord, (EatingRecord) => EatingRecord.childDiary)
  eatingRecords: EatingRecord[];

  @OneToMany(
    () => SleepingRecord,
    (SleepingRecord) => SleepingRecord.childDiary,
  )
  sleepingRecords: SleepingRecord[];

  @OneToMany(
    () => DiaperingRecord,
    (DiaperingRecord) => DiaperingRecord.childDiary,
  )
  diaperingRecords: DiaperingRecord[];

  @ManyToOne(() => Child)
  @JoinColumn()
  child: Relation<Child>;
}
