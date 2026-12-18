import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApplicationVersionNote } from './applications-version-note.entity.js';

@Entity()
export class ApplicationVersion {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'numeric' })
  major: number;

  @Column({ type: 'numeric' })
  minor: number;

  @Column({ type: 'numeric' })
  patch: number;

  @Column({ type: 'timestamp' })
  deployedDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(
    () => ApplicationVersionNote,
    (ApplicationVersionNote) => ApplicationVersionNote.applicationVersion,
  )
  applicationVersionNotes: ApplicationVersionNote[];
}
