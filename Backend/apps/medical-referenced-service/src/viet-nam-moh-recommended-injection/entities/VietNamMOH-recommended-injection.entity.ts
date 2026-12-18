import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Unique,
} from 'typeorm';
import { VietNamMOHRecommendedVaccine } from './VietNamMOH-recommended-vaccine.entity.js';

@Entity()
@Unique(['sequentialNumber', 'recommendedVaccineID'])
export class VietNamMOHRecommendedInjection {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  injectionName: string;

  @Column({ type: 'numeric', nullable: true })
  sequentialNumber: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  purpose: string;

  @Column({ type: 'numeric', nullable: true })
  recommendedMonthOldBegin: number;

  @Column({ type: 'numeric', nullable: true })
  recommededMonthOldEnd: number;

  @Column({ type: 'bigint', nullable: true })
  recommendedVaccineID: string;

  @ManyToOne(() => VietNamMOHRecommendedVaccine)
  recommendedVaccine: VietNamMOHRecommendedVaccine;
}
