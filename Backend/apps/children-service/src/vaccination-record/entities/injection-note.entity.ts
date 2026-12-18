import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { InjectionRecord } from './injection-record.entity.js';

@Entity()
export class InjectionNote {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 50 })
  title: string;

  @Column({ type: 'varchar', length: 100 })
  description: string;

  @ManyToOne(() => InjectionRecord)
  injectionRecord: Relation<InjectionRecord>;

  @Column({ type: 'bigint' })
  injectionRecordID: string;
}
