import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { VaccinationRecord } from './vaccination-record.entity.js';

@Entity()
export class Disease {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 30 })
  name: string;

  @Column({ type: 'varchar', length: 100 })
  description: string;

  // @ManyToOne(() => VaccinationRecord)
  // vaccinationRecord: Relation<VaccinationRecord>;

  @Column({ type: 'bigint' })
  vaccinationRecordID: string;
}
