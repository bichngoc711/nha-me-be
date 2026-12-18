import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { HealthExamination } from './health-examination.entity.js';

@Entity()
@Unique(['userID', 'healthExaminationID'])
export class OutboxNotitication {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'boolean', default: false })
  isSend: boolean;

  @Column({ type: 'varchar', length: 100 })
  notificationContent: string;

  @Column({ type: 'varchar', length: 30 })
  userID: string;

  @Column({ type: 'bigint' })
  healthExaminationID: string;

  @OneToOne(() => HealthExamination)
  @JoinColumn()
  healthExamination: Relation<HealthExamination>;
}
