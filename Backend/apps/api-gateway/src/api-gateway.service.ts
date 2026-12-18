import { Injectable } from '@nestjs/common';

@Injectable()
export class ApiGatewayService {
  checkHealth() {
    console.log(new Date() + ' - Handle check health api-gateway');
    return 'Api gateway - OK - Test cache phrase 2' + process.env.HOSTNAME;
  }

  checkAuthorize() {
    return 'Api gateway - auth check OK';
  }
}
