import { Injectable } from '@nestjs/common';
@Injectable()
export class ChildrenServiceService {
  checkHealth() {
    return 'Children service OK';
  }
}
