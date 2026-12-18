import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  type Relation,
} from 'typeorm';
import { InjectionRecord } from './injection-record.entity.js';
import { Child } from '../../child/entities/child.entity.js';
import { VaccinationRecordStatus } from '@app/contracts/children-service/children-service.enum.js';

export { VaccinationRecordStatus };

@Entity()
export class VaccinationRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  purpose: string;

  @Column({
    type: 'enum',
    enum: VaccinationRecordStatus,
    enumName: 'VaccinationRecordStatus',
  })
  status: VaccinationRecordStatus;

  @Column({ type: 'numeric' })
  medicalContactPhoneNumber: string;

  @Column({ type: 'varchar', length: 100 })
  note: string;

  @Column({ type: 'bigint' })
  childID: string;

  @Column({type: 'bigint'})
  vaccinationRecommendedID: string;

  @ManyToOne(() => Child)
  child: Relation<Child>;

  @OneToMany(
    () => InjectionRecord,
    (InjectionRecord) => InjectionRecord.vaccinationRecord,
  )
  injectionRecords: InjectionRecord[];
}
