import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Services } from '@app/contracts/system-service/services.enum.js';

export { Services };

@Entity()
export class Configuration {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: string | undefined;

  @Column({ type: 'varchar', length: 100 })
  host: string;

  @Column({ type: 'enum', enum: Services, enumName: 'Services', unique: true })
  name: Services;

  @Column({ type: 'int' })
  port: number;
}
