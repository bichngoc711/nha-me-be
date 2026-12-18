import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { ChildDiary } from './child-diary.entity.js';
import { EatingType } from '@app/contracts/children-service/children-service.enum.js';

@Entity()
export class EatingRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({
    type: 'enum',
    enum: EatingType,
    enumName: 'EatingType',
  })
  type: EatingType;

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
