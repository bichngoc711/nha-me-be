import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, layout } from '../../../components/common';
import { colors, type } from '../../../constants/theme';

const STEPS = ['Đọc câu hỏi của mẹ', 'Tìm thông tin phù hợp', 'Soạn câu trả lời'];

/** Trạng thái "Đang soạn câu trả lời": thanh chạy + các bước + nút dừng */
export default function TypingCard({ onCancel }: { onCancel: () => void }) {
  const [step, setStep] = useState(0);
  const [width, setWidth] = useState(240);
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(Animated.timing(x, { toValue: 1, duration: 1100, useNativeDriver: true }));
    loop.start();
    return () => {
      loop.stop();
    };
  }, [x]);

  useEffect(() => {
    if (step >= STEPS.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), 800);
    return () => clearTimeout(t);
  }, [step]);

  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: [-70, width] });
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <Card style={s.card}>
      <View style={[layout.row, { gap: 6 }]}>
        <Ionicons name="sparkles" size={14} color={colors.icon} />
        <Text style={[type.label, { color: colors.text }]}>Nhà Mẹ Bé AI</Text>
      </View>
      <Text style={type.input}>Đang tìm câu trả lời phù hợp...</Text>

      <View style={s.track} onLayout={onLayout}>
        <Animated.View style={[s.bar, { transform: [{ translateX }] }]} />
      </View>

      <View style={{ gap: 6 }}>
        {STEPS.map((label, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <View key={label} style={[layout.row, { gap: 8 }]}>
              <Ionicons
                name={done ? 'checkmark-circle' : active ? 'ellipse' : 'ellipse-outline'}
                size={14}
                color={done || active ? colors.icon : colors.placeholder}
              />
              <Text style={[type.body, active && { color: colors.text }]}>{label}</Text>
            </View>
          );
        })}
      </View>

      <Pressable onPress={onCancel} style={s.stop}>
        <Ionicons name="stop-circle-outline" size={15} color={colors.accent} />
        <Text style={[type.label, { color: colors.accent }]}>Dừng trả lời</Text>
      </Pressable>
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: 14, gap: 10 },
  track: { height: 6, borderRadius: 999, backgroundColor: colors.tint, overflow: 'hidden' },
  bar: { width: 70, height: 6, borderRadius: 999, backgroundColor: colors.primary },
  stop: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10,
    borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
});