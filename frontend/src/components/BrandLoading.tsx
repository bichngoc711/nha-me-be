import * as SplashScreen from 'expo-splash-screen';
import { Animated, Image, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useLoop, useReduceMotion } from '../hooks/useBob';

const HERO = require('../../assets/images/mother-baby.png');

const lift = (v: Animated.Value, px: number) => ({
  transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -px] }) }],
});

export default function BrandLoading() {
  const dark = useColorScheme() === 'dark';
  const reduce = useReduceMotion();
  const bob = useLoop(1400, 0, reduce);
  const d1 = useLoop(450, 0, reduce);
  const d2 = useLoop(450, 150, reduce);
  const d3 = useLoop(450, 300, reduce);

  return (
    <View
      style={[s.root, { backgroundColor: dark ? '#151014' : '#FFF5F7' }]}
      onLayout={() => SplashScreen.hideAsync().catch(() => {})}
      accessible
      accessibilityLabel="Đang mở Nhà Mẹ Bé"
    >
      <Animated.View style={[s.heroWrap, lift(bob, 10)]}>
        <Image source={HERO} style={s.hero} resizeMode="cover" />
      </Animated.View>
      <Text style={[s.title, { color: dark ? '#FFE3EA' : '#28181B' }]}>Nhà Mẹ Bé</Text>
      <Text style={[s.sub, { color: dark ? '#E2B8C3' : '#6C4951' }]}>Mẹ chờ xíu nha, bé sắp ra rồi 🐣</Text>

      <View style={s.dots}>
        {[d1, d2, d3].map((v, i) => (
          <Animated.View key={i} style={[s.dot, lift(v, 8)]} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  heroWrap: {
    width: 240,
    height: 240,
    borderRadius: 32,
    overflow: 'hidden',
    shadowColor: '#E8637E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  },
  hero: { width: '100%', height: '100%' },
  title: { marginTop: 14, fontSize: 28, fontWeight: '700', letterSpacing: -0.4 },
  sub: { fontSize: 14 },
  dots: { flexDirection: 'row', gap: 10, marginTop: 14, height: 20, alignItems: 'flex-end' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#FF8FA6' },
});