import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { Child } from '../../child/entities/child.entity.js';

@Entity()
export class GrowUpRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'timestamp' })
  date: Date;

  @Column({ type: 'numeric', comment: 'metric - cm' })
  height: number;

  @Column({ type: 'float', comment: 'metric - kg' })
  weight: number;

  @Column({ type: 'float', comment: 'metric - cm' })
  headCircumference: number;

  @Column({ type: 'bigint' })
  childID: string;

  @ManyToOne(() => Child)
  child: Relation<Child>;
}
