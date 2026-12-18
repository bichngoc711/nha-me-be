import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

export enum NotificationType {
  INJECTION = 'injection',
  HEALTH_EXAMINATION = 'health examination',
  SCHEDULED_TASK = 'scheduled task'
}

@Entity()
@Unique(['idempotencyID'])
export class Notification {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ enum: NotificationType, enumName: 'NotificationType' })
  type: NotificationType;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @Column({ type: 'boolean', default: false })
  isSent: boolean;

  @Column({ type: 'varchar', length: 100 })
  content: string;

  @Column({ type: 'bigint' })
  userID: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  idempotencyID: string;
}
