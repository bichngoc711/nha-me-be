import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { User } from './user.entity.js';

@Entity()
export class ProfileImage {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 200 })
  URL: string;

  @Column({ type: 'boolean', default: false })
  isPresentativeImage: boolean;

  @Column({ type: 'varchar', length: 30 })
  imagePublicID: string;
  
  @CreateDateColumn()
  createdAt: Date;
  
  @Column({ type: 'bigint' })
  userID: string;

  @ManyToOne(() => User)
  user: Relation<User>;
}
