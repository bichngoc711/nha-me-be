import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { Child } from './child.entity.js';

@Entity()
export class ChildImage {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 200 })
  URL: string;

  @Column({ type: 'varchar', length: 30 })
  imagePublicID: string;

  @Column({ type: 'boolean', default: false })
  isPresentativeImage: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Child)
  child: Relation<Child>;

  @Column({ type: 'bigint' })
  childID: string;
}
