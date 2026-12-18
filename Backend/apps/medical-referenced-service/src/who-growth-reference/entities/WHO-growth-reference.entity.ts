import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Unique,
} from 'typeorm';

import { Gender } from '@app/contracts/medical-referenced-service/medical-service.enums.js';

@Entity()
@Unique(['monthOld', 'gender'])
export class WHOGrowthReference {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'numeric', nullable: true })
  monthOld: number;

  @Column({
    type: 'enum',
    enum: Gender,
    enumName: 'Gender',
    nullable: true,
  })
  gender: Gender;

  @Column({ type: 'float', comment: 'metric - kg', nullable: true })
  standardWeight: number;

  @Column({ type: 'float', comment: 'metric - kg', nullable: true })
  weight_1SD: number;

  @Column({ type: 'float', comment: 'metric - kg', nullable: true })
  weight_2SD: number;

  @Column({ type: 'float', comment: 'metric - kg', nullable: true })
  weight_3SD: number;

  @Column({ type: 'float', comment: 'metric - kg', nullable: true })
  weight_minus1SD: number;

  @Column({ type: 'float', comment: 'metric - kg', nullable: true })
  weight_minus2SD: number;

  @Column({ type: 'float', comment: 'metric - kg', nullable: true })
  weight_minus3SD: number;

  @Column({ type: 'float', comment: 'metric - cm', nullable: true })
  standardHeight: number;

  @Column({ type: 'float', comment: 'metric - cm', nullable: true })
  height_1SD: number;

  @Column({ type: 'float', comment: 'metric - cm', nullable: true })
  height_2SD: number;

  @Column({ type: 'float', comment: 'metric - cm', nullable: true })
  height_3SD: number;

  @Column({ type: 'float', comment: 'metric - cm', nullable: true })
  height_minus1SD: number;

  @Column({ type: 'float', comment: 'metric - cm', nullable: true })
  height_minus2SD: number;

  @Column({ type: 'float', comment: 'metric - cm', nullable: true })
  height_minus3SD: number;
}
