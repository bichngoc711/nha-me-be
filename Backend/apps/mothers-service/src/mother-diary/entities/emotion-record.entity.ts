import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { MotherDiary } from './mother-diary.entity.js';

@Entity()
export class EmotionRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({ type: 'varchar', length: 20 })
  emotion: string;

  @Column({ type: 'numeric' })
  energyLevel: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => MotherDiary)
  motherDiary: Relation<MotherDiary>;

  @Column({ type: 'bigint' })
  motherDiaryID: string;
}
