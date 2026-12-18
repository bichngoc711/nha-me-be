import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Relation
} from 'typeorm';
import { OutboxNotitication } from './outbox-notification.entity.js';

@Entity()
export class HealthExamination {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 30 })
  title: string;

  @Column({ type: 'varchar', length: 50 })
  purpose: string;

  @Column({ type: 'timestamp' })
  scheduledDate: Date;

  @Column({ type: 'timestamp' })
  examinationDate: Date;

  @Column({ type: 'varchar', length: 20 })
  doctorName: string;

  @Column({ type: 'numeric' })
  medicalContactPhoneNumber: string;

  @Column({ type: 'boolean' })
  reminder: boolean;

  @Column({ type: 'boolean', default: false })
  reminded: boolean;

  @Column({ type: 'varchar', length: 40 })
  examinationSite: string;

  @Column({ type: 'varchar', length: 100 })
  result: string;

  @Column({ type: 'bigint' })
  userID: string;

  @OneToMany(
    () => OutboxNotitication,
    (Outbox) => Outbox.healthExamination
  )
  outboxNotifications: Relation<OutboxNotitication>[];
}
