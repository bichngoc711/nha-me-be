import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { DailyMoment } from './daily-moment.entity.js';

@Entity()
export class MomentImage {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 60 })
  URL: string;

  @Column({ type: 'varchar', length: 30 })
  imagePublicID: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'bigint' })
  dailyMomentID: string;

  @ManyToOne(() => DailyMoment)
  dailyMoment: Relation<DailyMoment>;
}
