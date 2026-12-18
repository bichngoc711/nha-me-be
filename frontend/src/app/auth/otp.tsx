import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { confirmSignUp, resendSignUpOtp, signIn as signInApi } from '../../api/authApi';
import { pendingSignup } from '../../api/pendingSignup';
import { getErrorMessage } from '../../api/client';
import { getUserId } from '../../api/session';
import { useAuth } from '../../context/AuthContext';
import OtpScreen from '../../screens/auth/OtpScreen';
import { resolveNextRoute } from '../../services/nextRoute';

export default function Otp() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { userID, contact } = useLocalSearchParams<{ userID?: string; contact?: string }>();
  const [loading, setLoading] = useState(false);

  return (
    <OtpScreen
      loading={loading}
      maskedContact={contact}
      onBackPress={() => router.back()}
      onChangeContactPress={() => router.back()}
      onResendPress={async () => {
        if (!userID) return;
        try {
          await resendSignUpOtp(userID);
        } catch (e) {
          Alert.alert('Không gửi lại được mã', getErrorMessage(e));
        }
      }}
      onVerifyPress={async (code) => {
        if (!userID || loading) return;
        try {
          setLoading(true);
          const res = await confirmSignUp(userID, code);
          let token = res.data?.accessToken;
          if (!token) {
            const cred = pendingSignup.take(userID);
            if (cred) {
              try {
                token = (await signInApi({ username: cred.username, password: cred.password })).data?.accessToken;
              } catch {
                token = undefined;
              }
            }
          }
          if (token) {
            await signIn(token, userID);
          }

          if (!getUserId()) {
            Alert.alert('Đăng ký thành công', 'Vui lòng đăng nhập để tiếp tục.');
            router.replace('/auth/login');
            return;
          }

          const next = await resolveNextRoute(String(userID));
          router.replace((next === '/baby-profile/create' ? '/auth/register-success' : next) as any);
        } catch (e) {
          Alert.alert('Mã không đúng hoặc đã hết hạn', getErrorMessage(e));
        } finally {
          setLoading(false);
        }
      }}
    />
  );
}