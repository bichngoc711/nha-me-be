import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import axios from 'axios';
import RegisterScreen from '../../screens/auth/RegisterScreen';
import { useMother } from '../../screens/mother-profile/MotherContext';
import { signUp, signIn, getProfile, getUnverifiedUser, resendSignUpOtp } from '../../api/authApi';
import { getErrorMessage } from '../../api/client';
import { saveSession, getUserId, clearSession } from '../../api/session';
import { saveRole } from '../../api/roleStore';
import { pendingSignup } from '../../api/pendingSignup';

const maskEmail = (email = '') => {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(name.length - 2, 2))}@${domain}`;
};

const pickUserId = (d: any) =>
  d?.userID ?? d?.ID ?? d?.id ?? d?.data?.userID ?? d?.data?.ID;

const recoverUnverifiedUser = async (email: string, password: string) => {
  try {
    const found = pickUserId((await getUnverifiedUser(email)).data);
    if (found) return String(found);
  } catch {
    /* rơi xuống cách dự phòng bên dưới */
  }
  const res = await signIn({ username: email, password });
  const token = res.data?.accessToken;
  if (!token) return null;

  await saveSession(token);
  try {
    const userID = getUserId();
    if (!userID) return null;

    const profile = await getProfile(userID);
    const verified =
      profile.data?.emailStatus && profile.data.emailStatus !== 'un-verified';
    return verified ? null : userID;
  } finally {
    await clearSession();
  }
};

export default function Register() {
  const router = useRouter();
  const { setMother } = useMother();
  const [loading, setLoading] = useState(false);

  const goOtp = async (userID: string, email: string, role?: string, password?: string) => {
    await saveRole(String(userID), role);
    if (password) pendingSignup.set(String(userID), email.trim(), password);
    router.push({
      pathname: '/auth/otp',
      params: { userID: String(userID), contact: maskEmail(email) },
    });
  };

  return (
    <RegisterScreen
      loading={loading}
      onBack={() => router.back()}
      onSubmit={async (data) => {
        if (loading) return;
        try {
          setLoading(true);
          setMother({
            fullName: data.fullName,
            email: data.email,
            phone: data.phoneNumber,
            createdAt: new Date(),
          });

          try {
            const res = await signUp({
              publicName: data.username,
              privateName: data.fullName,
              birthDate: data.birthDate,
              gender: data.gender,
              bloodType: data.bloodType,
              phoneNumber: data.phoneNumber,
              email: data.email,
              password: data.password,

            });

            const userID = pickUserId(res.data);
            if (userID) {
              await goOtp(String(userID), data.email, data.role, data.password);
              return;
            }
            throw new Error('NO_USER_ID');
          } catch (e: any) {
            const status = axios.isAxiosError(e) ? e.response?.status : undefined;
            if (__DEV__) console.log('SIGN-UP ERROR:', status);

            const recoverable =
              status === 500 || status === 409 || e?.message === 'NO_USER_ID';
            if (!recoverable) throw e;

            let userID: string | null = null;
            try {
              userID = await recoverUnverifiedUser(data.email.trim(), data.password);
            } catch {
              userID = null;
            }

            if (!userID) {
              if (status === 409) {
                Alert.alert(
                  'Email đã được đăng ký',
                  'Hãy đăng nhập, hoặc nhập đúng mật khẩu đã đặt lúc đăng ký để tiếp tục xác thực.',
                );
                return;
              }
              throw e;
            }

            if (status === 409) {
              try {
                await resendSignUpOtp(userID);
              } catch {}
            }
            await goOtp(userID, data.email, data.role, data.password);
          }
        } catch (e) {
          Alert.alert('Đăng ký thất bại', getErrorMessage(e));
        } finally {
          setLoading(false);
        }
      }}
      onLoginPress={() => router.push('/auth/login')}
    />
  );
}