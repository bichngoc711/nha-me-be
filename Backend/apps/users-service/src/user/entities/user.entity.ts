import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  OneToOne,
  type Relation,
} from 'typeorm';
import { UserRole } from './user-role.entity.js';
import { ProfileImage } from './profile-image.entity.js';
import { Note } from './note.entity.js';
import { Setting } from './setting.entity.js';
import { OTP } from '../../auth/entities/OTP.entity.js';
import {
  AccountStatus,
  BloodType,
  UserGender,
} from '@app/contracts/users-service/users-service.enum.js';
import { Day } from '../../scheduled-task/entities/day.entity.js';
import { FamilyUser } from './family-user.entity.js';
import { Exclude } from 'class-transformer';

@Entity()
export class User {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  publicName: string;

  @Column({ type: 'varchar', length: 30 })
  privateName: string;

  @Column({ type: 'date', nullable: true })
  birthDate: Date;

  @Column({
    type: 'enum',
    enum: UserGender,
    enumName: 'UserGender',
    nullable: true,
  })
  gender: UserGender;

  @Column({
    type: 'enum',
    enum: BloodType,
    enumName: 'BloodType',
    nullable: true,
  })
  bloodType: BloodType;

  @Column({ type: 'numeric', nullable: true })
  phoneNumber: number;

  @Column({ type: 'varchar', length: 50 })
  email: string;

  @Exclude()
  @Column({ type: 'varchar', length: 200 })
  password: string;

  @Column({
    type: 'enum',
    enum: AccountStatus,
    enumName: 'AccountStatus',
    default: AccountStatus.DELETED,
  })
  accountStatus: AccountStatus;

  @OneToMany(() => UserRole, (UserRole) => UserRole.user)
  listUserRole: Relation<UserRole>[];

  @OneToMany(() => ProfileImage, (ProfileImage) => ProfileImage.user)
  profileImages: Relation<ProfileImage>[];

  @OneToMany(() => Note, (Note) => Note.user)
  notes: Relation<Note>[];

  @OneToMany(() => Day, (Day) => Day.user)
  days: Relation<Day>[];

  @OneToMany(() => OTP, (OTP) => OTP.user)
  otps: Relation<OTP>[];

  @OneToMany(() => FamilyUser, (FamilyUser) => FamilyUser.user)
  familyUsers: Relation<FamilyUser>[];

  @OneToOne(() => Setting)
  setting: Relation<Setting>;
}
