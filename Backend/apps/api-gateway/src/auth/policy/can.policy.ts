import { Policy } from '@nestjs/authorization';
import { RoleType } from '@app/contracts/users-service/users-service.enum.js';

@Policy()
export class CanPolicy {
  isUser(user: any): boolean {
    console.log('Check user ' + user);
    let check = false;

    for (const userRole of user.listUserRole) {
      if (
        userRole.role.role == RoleType.USER ||
        userRole.role.role == RoleType.ADMIN
      ) {
        check = true;
        break;
      }
    }

    return check;
  }

  isAdmin(user: any): boolean {
    for (const userRole of user.listUserRole) {
      if (userRole.role.role == RoleType.ADMIN) {
        return true;
      }
    }

    return false;
  }
}
