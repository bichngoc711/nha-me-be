import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Note } from './note.entity.js';

@Entity()
export class NoteContent {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar' })
  text: string;

  @ManyToOne(() => Note)
  note: Relation<Note>;

  @Column({ type: 'bigint' })
  noteID: string;
}
