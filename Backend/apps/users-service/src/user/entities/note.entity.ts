import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation
} from 'typeorm';
import { User } from './user.entity.js';

@Entity()
export class Note {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  title: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  content: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({ type: 'bigint' })
  userID: string;

  @ManyToOne(() => User)
  user: Relation<User>;
}
