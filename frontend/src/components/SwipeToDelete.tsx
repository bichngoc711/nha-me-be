import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, View } from 'react-native';

const ACTION_W = 72;

export default function SwipeToDelete({ children, onDelete }: { children: ReactNode; onDelete: () => void }) {
  const x = useRef(new Animated.Value(0)).current;
  const open = useRef(false);
  const cur = useRef(0);
  const [isOpen, setIsOpen] = useState(false);

  const snap = (to: number) => {
    open.current = to !== 0;
    setIsOpen(to !== 0);
    cur.current = to;
    Animated.spring(x, { toValue: to, useNativeDriver: true, bounciness: 0 }).start();
  };
  const reveal = x.interpolate({ inputRange: [-ACTION_W, -4, 0], outputRange: [1, 1, 0], extrapolate: 'clamp' });
  const settle = () => snap(cur.current < -ACTION_W / 2 ? -ACTION_W : 0);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        const base = open.current ? -ACTION_W : 0;
        const v = Math.max(-ACTION_W, Math.min(0, base + g.dx));
        cur.current = v;
        x.setValue(v);
      },
      onPanResponderRelease: settle,
      onPanResponderTerminate: settle,
    }),
  ).current;

  return (
    <View>
      <Animated.View style={[s.behind, { opacity: reveal }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xóa"
          onPress={() => {
            snap(0);
            onDelete();
          }}
          style={s.btn}
        >
          <Ionicons name="trash-outline" size={22} color="#fff" />
        </Pressable>
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: x }] }} {...pan.panHandlers}>
        {children}
        {/* Đang mở: chạm vào thẻ để đóng lại, không mở cuộc trò chuyện nhầm */}
        {isOpen && (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => snap(0)}
            accessibilityRole="button"
            accessibilityLabel="Đóng"
          />
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  behind: { position: 'absolute', top: 0, bottom: 0, right: 0, width: ACTION_W, alignItems: 'flex-end', justifyContent: 'center' },
  btn: { width: ACTION_W - 8, height: '100%', borderRadius: 12, backgroundColor: '#E5484D', alignItems: 'center', justifyContent: 'center' },
});
