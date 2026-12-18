import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  type Relation,
} from 'typeorm';
import { ApplicationVersion } from './application-version.entity.js';

export enum ApplicationVersionNoteType {
  TITLE = 'header',
}

@Entity()
export class ApplicationVersionNote {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({
    enum: ApplicationVersionNoteType,
    enumName: 'ApplicationVersionNoteType',
  })
  type: ApplicationVersionNoteType;

  @Column({ type: 'varchar', length: 200 })
  description: string;

  @ManyToOne(() => ApplicationVersion)
  applicationVersion: Relation<ApplicationVersion>;

  @Column({ type: 'bigint' })
  applicationVersionID: string;
}
