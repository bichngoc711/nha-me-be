import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { authenticate, isLockActive } from '../services/appLock/appLock';
import { shouldLock } from '../services/appLock/lockPolicy';
export default function AppLockGate() {
  const { ready, userId } = useAuth();
  const [locked, setLocked] = useState(false);
  const backgroundedAt = useRef<number | null>(null);
  const coldChecked = useRef(false);
  const prompting = useRef(false);

  const unlock = useCallback(async () => {
    if (prompting.current) return;
    prompting.current = true;
    try {
      if (await authenticate()) setLocked(false);
    } finally {
      prompting.current = false;
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!userId) {
      coldChecked.current = true;
      setLocked(false);
      return;
    }
    if (coldChecked.current) return;
    coldChecked.current = true;
    isLockActive().then((on) => {
      if (on) {
        setLocked(true);
        unlock();
      }
    });
  }, [ready, userId, unlock]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async (st) => {
      if (st !== 'active') {
        if (backgroundedAt.current === null) backgroundedAt.current = Date.now();
        return;
      }
      const at = backgroundedAt.current;
      backgroundedAt.current = null;
      const enabled = await isLockActive();
      if (shouldLock({ enabled, signedIn: !!userId, backgroundedAt: at, now: Date.now() })) {
        setLocked(true);
        unlock();
      }
    });
    return () => sub.remove();
  }, [userId, unlock]);

  if (!locked) return null;
  return (
    <View style={s.overlay} accessibilityViewIsModal>
      <Ionicons name="lock-closed-outline" size={44} color={colors.accent} />
      <Text style={type.h2}>Ứng dụng đã khóa</Text>
      <Text style={[type.body, { textAlign: 'center' }]}>
        Dữ liệu sức khỏe của bé được bảo vệ. Mẹ xác thực để tiếp tục.
      </Text>
      <Pressable onPress={unlock} style={s.btn} accessibilityRole="button" accessibilityLabel="Mở khóa ứng dụng">
        <Ionicons name="finger-print-outline" size={18} color={colors.onPrimary} />
        <Text style={type.button}>Mở khóa</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 32,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: colors.primary,
    marginTop: 8,
  },
});
