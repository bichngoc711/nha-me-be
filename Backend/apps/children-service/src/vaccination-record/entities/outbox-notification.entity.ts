import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  type Relation,
  JoinColumn,
  OneToOne,
  Unique,
} from 'typeorm';
import { InjectionRecord } from './injection-record.entity.js';

@Entity()
@Unique(['userID', 'injectionRecordID'])
export class OutboxNotitication {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 100 })
  notificationContent: string;

  @Column({ type: 'boolean', default: false })
  isSend: boolean;

  @Column({ type: 'varchar', length: 30 })
  userID: string;

  @Column({ type: 'bigint' })
  injectionRecordID: string;

  @OneToOne(() => InjectionRecord)
  @JoinColumn()
  injectionRecord: Relation<InjectionRecord>;
}
