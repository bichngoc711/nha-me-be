import { Injectable } from '@nestjs/common';

@Injectable()
export class MedicalReferencedServiceService {
  checkHealth() {
    return 'Medical service OK';
  }
}
