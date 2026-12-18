import { api } from './client';
import { normalizeLoginId } from './loginId';
import { EP } from './endpoints';
import { normalizePhone } from '../utils/phone';

export { normalizeLoginId };

export type SignUpPayload = {
  publicName: string;
  privateName: string;
  birthDate: string;
  gender?: string;
  bloodType?: string;
  phoneNumber: string;
  email: string;
  password: string;
};

export type SignInPayload = {
  username: string;
  password: string;
};

export const signUp = (payload: SignUpPayload) =>
  api.post(EP.auth.signUp, {
    ...payload,
    email: payload.email.trim().toLowerCase(),
    phoneNumber: normalizePhone(payload.phoneNumber),
  });

export const confirmSignUp = (userID: string, code: string) =>
  api.patch(EP.auth.signUp, { userID, code });

export const resendSignUpOtp = (userID: string) =>
  api.post(EP.auth.resendOtp(userID));

/** Tài khoản đã đăng ký nhưng chưa xác thực email (trả về user, hoặc rỗng nếu không có). */
export const getUnverifiedUser = (email: string) =>
  api.get(EP.auth.unverifiedUser(normalizeLoginId(email)));

export const signIn = (payload: SignInPayload) =>
  api.post(EP.auth.signIn, { ...payload, username: normalizeLoginId(payload.username) });

export const getProfile = (userID: string) =>
  api.get(EP.users.profile(userID));

export const changePassword = (userID: string, currentPassword: string, newPassword: string) =>
  api.patch(EP.users.changePassword(userID), { currentPassword, newPassword });
