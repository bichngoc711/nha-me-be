import { Services } from '../services.enum.js';

export class CreateConfigurationDto {
  host: string;
  name: Services;
  port: number;
}
