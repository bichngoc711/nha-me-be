import { useRouter } from 'expo-router';
import { ReactNode, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import type { Role } from '../api/roleStore';
import { useMother } from '../screens/mother-profile/MotherContext';

const HOME: Record<Role, string> = { admin: '/admin', relative: '/family/connect', mother: '/tabs/home' };

export default function RoleGuard({ allow, children }: { allow: Role; children: ReactNode }) {
  const { role, roleReady } = useMother();
  const router = useRouter();
  const denied = roleReady && role !== allow && (allow === 'admin' || !!role);
  const target = role ? HOME[role] : '/tabs/home';

  useEffect(() => {
    if (denied) router.replace(target as never);
  }, [denied, target, router]);

  if (!roleReady || denied) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return <>{children}</>;
}
