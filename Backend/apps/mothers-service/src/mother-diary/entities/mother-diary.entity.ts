import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Unique,
} from 'typeorm';
import { EmotionRecord } from './emotion-record.entity.js';

@Entity()
@Unique(['datetime', 'userID'])
export class MotherDiary {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'date' })
  datetime: Date;

  @Column({ type: 'varchar', length: 100 })
  content: string;

  @Column({ type: 'bigint' })
  userID: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => EmotionRecord, (EmotionRecord) => EmotionRecord.motherDiary)
  emotionRecords: EmotionRecord[];
}
