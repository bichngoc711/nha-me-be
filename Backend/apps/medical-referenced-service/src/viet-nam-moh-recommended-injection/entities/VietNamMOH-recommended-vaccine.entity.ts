import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Relation,
} from 'typeorm';
import { VietNamMOHRecommendedInjection } from './VietNamMOH-recommended-injection.entity.js';

@Entity()
export class VietNamMOHRecommendedVaccine {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  vaccineName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  purpose: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  note: string;

  @OneToMany(
    () => VietNamMOHRecommendedInjection,
    (VietNamMOHRecommendedInjection) =>
      VietNamMOHRecommendedInjection.recommendedVaccine,
  )
  listRecommendedInjection: Relation<VietNamMOHRecommendedInjection>[];
}
