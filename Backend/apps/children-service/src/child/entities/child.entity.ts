import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  type Relation,
} from 'typeorm';
import { ChildImage } from './child-image.entity.js';
import { ChildDiary } from '../../child-diary/entities/child-diary.entity.js';
import { GrowUpRecord } from '../../grow-up-record/entities/grow-up-record.entity.js';
import { VaccinationRecord } from '../../vaccination-record/entities/vaccination-record.entity.js';
import { BloodType, ChildGender} from '@app/contracts/children-service/children-service.enum.js';

export { BloodType, ChildGender };

@Entity()
export class Child {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 30 })
  name: string;

  @Column({ type: 'varchar', length: 30 })
  nickName: string;

  @Column({ type: 'timestamp' })
  birthDate: Date;

  @Column({
    type: 'enum',
    enum: ChildGender,
    enumName: 'ChildGender',
  })
  gender: ChildGender;

  @Column({
    type: 'enum',
    enum: BloodType,
    enumName: 'BloodType',
  })
  bloodType: BloodType;

  @Column({ type: 'timestamp' })
  EDD: Date;

  @Column({ type: 'float', comment: 'metric - kg' })
  birthWeight: number;

  @Column({ type: 'bigint' })
  userID: string;

  @OneToMany(() => ChildImage, (ChildImage) => ChildImage.child)
  childImages: Relation<ChildImage>[];

  @OneToMany(() => GrowUpRecord, (GrowUpRecord) => GrowUpRecord.child)
  growUpRecords: Relation<GrowUpRecord>[];

  @OneToMany(() => ChildDiary, (ChildDiary) => ChildDiary.child)
  childDiaries: Relation<ChildDiary>[];

  @OneToMany(
    () => VaccinationRecord,
    (VaccinationRecord) => VaccinationRecord.child,
  )
  vaccinationRecords: Relation<VaccinationRecord>[];
}
