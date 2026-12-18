import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { normalizeLoginId, signIn as signInApi } from '../../api/authApi';
import { getErrorMessage } from '../../api/client';
import { clearAdminRole, hasAdminRole, isAdminLogin, saveRole } from '../../api/roleStore';
import { decodeJwtPayload } from '../../api/jwt';
import { getUserId } from '../../api/session';
import { useAuth } from '../../context/AuthContext';
import LoginScreen from '../../screens/auth/LoginScreen';
import { resolveNextRoute } from '../../services/nextRoute';
import { prefetchReference } from '../../services/offline/prefetch';
import { flush } from '../../services/offline/syncEngine';
const TEST_ROLES: Record<string, 'mother' | 'relative'> = {
  '3': 'mother', 
  '6': 'relative', 
};

const ensureTestRole = async (id: string) => {
  if (!__DEV__) return;
  const role = TEST_ROLES[id];
  if (!role) return;
  await saveRole(id, role);
};
const idFromPayload = (p: Record<string, any> | null): string | null => {
  const id = p?.sub ?? p?.userId ?? p?.userID ?? p?.id ?? p?.ID ?? null;
  return id != null ? String(id) : null;
};

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (data: { value: string; password: string }) => {
    if (loading) return;

    if (!data.value || !data.password) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ tài khoản và mật khẩu.');
      return;
    }

    try {
      setLoading(true);

      const res = await signInApi({
        username: data.value,
        password: data.password,
      });

      const d = res.data ?? {};
      const token = d.accessToken;

      if (!token) {
        Alert.alert('Lỗi', 'Máy chủ không trả về token đăng nhập.');
        return;
      }

      const idFromBody = d.user?.ID ?? d.user?.id ?? d.userID ?? d.userId ?? d.ID ?? null;
      const idFromJwt = idFromPayload(decodeJwtPayload(token));
      const userId = idFromBody ?? idFromJwt;

      if (userId != null) {
        await ensureTestRole(String(userId));
        const admin = isAdminLogin(normalizeLoginId(data.value)) || hasAdminRole(userId, d.user, d.roles, d.role, decodeJwtPayload(token));
        if (admin) await saveRole(userId, 'admin');
        else await clearAdminRole(userId);
      }

      await signIn(token, userId);
      flush();
      prefetchReference();
      const currentUserId = getUserId();
      if (!currentUserId) {
        Alert.alert('Lỗi', 'Không xác định được tài khoản từ phản hồi của máy chủ.');
        return;
      }

      const uid = String(currentUserId);

      await ensureTestRole(uid);

      router.replace((await resolveNextRoute(uid)) as any);
    } catch (e) {
      Alert.alert('Đăng nhập thất bại', getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginScreen
      loading={loading}
      onBack={() => router.back()}
      onSubmit={handleLogin}
      onRegisterPress={() => router.push('/auth/register')}
    />
  );
}