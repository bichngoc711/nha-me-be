import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { ChildDiary } from './child-diary.entity.js';
import { DiaperingType } from '@app/contracts/children-service/children-service.enum.js';

export { DiaperingType };

@Entity()
export class DiaperingRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({
    type: 'enum',
    enum: DiaperingType,
    enumName: 'DiaperingType',
  })
  type: DiaperingType;

  @Column({ type: 'varchar', length: 15 })
  quantity: string;

  @Column({ type: 'varchar', length: 15 })
  color: string;

  @Column({ type: 'varchar', length: 15 })
  structure: string;

  @Column({ type: 'varchar', length: 30 })
  description: string;

  @Column({ type: 'bigint' })
  childDiaryID: string;

  @ManyToOne(() => ChildDiary)
  childDiary: Relation<ChildDiary>;
}
