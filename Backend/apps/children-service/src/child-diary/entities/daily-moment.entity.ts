import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  type Relation,
} from 'typeorm';
import { ChildDiary } from './child-diary.entity.js';
import { MomentImage } from './moment-image.entity.js';

@Entity()
export class DailyMoment {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({ type: 'varchar', length: 30 })
  title: string;

  @Column({ type: 'varchar', length: 30 })
  description: string;

  @Column({ type: 'bigint' })
  childDiaryID: string;

  @OneToMany(() => MomentImage, (MomentImage) => MomentImage.dailyMoment)
  momentImages: MomentImage[];

  @ManyToOne(() => ChildDiary)
  childDiary: Relation<ChildDiary>;
}
