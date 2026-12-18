import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  type Relation,
} from 'typeorm';
import { VaccinationRecord } from './vaccination-record.entity.js';
import { InjectionNote } from './injection-note.entity.js';
import { InjectionRecordStatus } from '@app/contracts/children-service/children-service.enum.js';
import { OutboxNotitication } from './outbox-notification.entity.js';

@Entity()
export class InjectionRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'numeric' })
  sequentialNumber: number;

  @Column({
    type: 'enum',
    enum: InjectionRecordStatus,
    enumName: 'InjectionRecordStatus',
    nullable: true,
  })
  status: InjectionRecordStatus;

  @Column({ type: 'numeric' })
  recommendedMonthOldBegin: number;

  @Column({ type: 'numeric' })
  recommededMonthOldEnd: number;

  @Column({ type: 'timestamp' })
  injectionDate: Date;

  @Column({ type: 'timestamp' })
  scheduledDate: Date;

  @Column({ type: 'boolean' })
  reminder: boolean;

  @Column({ type: 'boolean', default: false })
  reminded: boolean;

  @Column({ type: 'varchar', length: 50 })
  injectionSite: string;

  @Column({ type: 'varchar', length: 30 })
  vaccinatorName: string;

  @Column({ type: 'varchar', length: 30 })
  vaccineBatch: string;

  @Column({ type: 'numeric' })
  medicalContactPhoneNumber: string;

  @Column({ type: 'varchar', length: 50 })
  origin: string;

  @Column({ type: 'varchar', length: 50 })
  purpose: string;

  @Column({ type: 'varchar', length: 100 })
  note: string;

  @Column({ type: 'bigint' })
  vaccinationRecordID: string;

  @Column({type: 'bigint'})
  injectionRecommendedID: string;

  @ManyToOne(() => VaccinationRecord)
  vaccinationRecord: Relation<VaccinationRecord>;

  @OneToMany(
    () => InjectionNote,
    (InjectionNote) => InjectionNote.injectionRecord,
  )
  injectionNotes: Relation<InjectionNote>[];

  @OneToMany(
    () => OutboxNotitication,
    (OutboxNotitication) => OutboxNotitication.injectionRecord,
  )
  outboxNotifications: Relation<OutboxNotitication>[];
}
