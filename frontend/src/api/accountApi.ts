import { http, unwrap } from './http';
import { Rec } from './familyApi';
import { EP } from './endpoints';

export const accountApi = {
  deleteAccount: async (userID: string) => unwrap<Rec>(await http.delete(EP.users.deleteAccount(userID))),
};
