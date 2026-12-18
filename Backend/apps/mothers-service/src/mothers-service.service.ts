import { Injectable } from '@nestjs/common';

@Injectable()
export class MothersServiceService {
  checkHealth() {
    return 'Mother service OK';
  }
}
