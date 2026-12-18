import { memo, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLoop, useReduceMotion } from '../../hooks/useBob';

type WelcomeScreenProps = {
  onRegisterPress?: () => void;
  onLoginPress?: () => void;
};

const LOGO = require('../../../assets/images/logo.png');
const MOTHER_BABY = require('../../../assets/images/mother-baby.png');


const COLORS = {
  white: '#FFFFFF',
  title: '#28181B',
  body: '#6C4951',
  muted: '#9A7F84',
} as const;

const SCREEN_WIDTH = 390;
const CONTENT_WIDTH = SCREEN_WIDTH - 40; 

const STICKERS = [
  { e: '🍼', pos: { left: 10, top: 168 }, size: 32, delay: 0 },
  { e: '🧸', pos: { right: 8, top: 214 }, size: 36, delay: 350 },
  { e: '⭐', pos: { left: 16, top: 410 }, size: 28, delay: 700 },
  { e: '💗', pos: { right: 18, top: 436 }, size: 30, delay: 1050 },
] as const;

const lift = (v: Animated.Value, px: number) => ({
  transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -px] }) }],
});

function Sticker({ e, pos, size, delay, reduce }: { e: string; pos: object; size: number; delay: number; reduce: boolean }) {
  const v = useLoop(1600, delay, reduce);
  return (
    <Animated.Text pointerEvents="none" style={[styles.sticker, pos, { fontSize: size }, lift(v, 10)]}>
      {e}
    </Animated.Text>
  );
}

function useEnter(reduce: boolean, delay: number) {
  const [v] = useState(() => new Animated.Value(reduce ? 1 : 0));
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, { toValue: 1, duration: 520, delay, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
  }, [v, reduce, delay]);
  return v;
}

const pop = (v: Animated.Value, from = 24) => ({
  opacity: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
  transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
});

function WelcomeScreen({ onRegisterPress, onLoginPress }: WelcomeScreenProps) {
  const reduce = useReduceMotion();
  const brandIn = useEnter(reduce, 0);
  const heroIn = useEnter(reduce, 140);
  const copyIn = useEnter(reduce, 280);
  const actionsIn = useEnter(reduce, 420);
  const logoBob = useLoop(1500, 0, reduce);
  const heroBob = useLoop(2400, 0, reduce);
  const pulse = useLoop(1100, 600, reduce);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        {/* Brand Area */}
        <Animated.View style={[styles.brandArea, pop(brandIn, -16)]}>
          <Animated.View style={[styles.logoWrapper, lift(logoBob, 5)]}>
            <View style={styles.logoGlow} />
            <View style={styles.logoFrame}>
              <Image source={LOGO} style={styles.logoImage} />
            </View>
          </Animated.View>
          <Text style={styles.brandTitle}>Nhà Mẹ Bé</Text>
          <Text style={styles.brandSubtitle}>
            Đồng hành cùng mẹ trên hành trình yêu thương
          </Text>
        </Animated.View>

        <Animated.View style={[styles.heroArea, pop(heroIn, 36)]}>
          <View style={styles.heroHaloBack} pointerEvents="none" />
          <Animated.View style={[styles.heroCard, lift(heroBob, 6)]}>
            <View style={styles.heroImageWrap}>
              <Image
                source={MOTHER_BABY}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <View style={styles.heroImageTint} pointerEvents="none" />
            </View>
          </Animated.View>
        </Animated.View>

        {STICKERS.map((st) => (
          <Sticker key={st.e} e={st.e} pos={st.pos} size={st.size} delay={st.delay} reduce={reduce} />
        ))}

        <Animated.View style={[styles.welcomeCopy, pop(copyIn)]}>
          <Text style={styles.heading}>Chào mừng mẹ đến với Nhà Mẹ Bé 💕</Text>
          <Text style={styles.description}>
            Theo dõi sức khỏe, chăm sóc và hành trình lớn khôn của bé mỗi ngày.
          </Text>
        </Animated.View>

        <Animated.View style={[styles.actions, pop(actionsIn)]}>
          <Animated.View
            style={{
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) }],
            }}
          >
            <Pressable
              accessibilityRole="button"
              onPress={onRegisterPress}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>Đăng ký</Text>
              <Text style={styles.buttonArrow}>›</Text>
            </Pressable>
          </Animated.View>

          <Pressable
            accessibilityRole="button"
            onPress={onLoginPress}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Đăng nhập</Text>
          </Pressable>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

export default memo(WelcomeScreen);

const jakarta = { fontFamily: 'Plus Jakarta Sans' } as const;
const epilogue = { fontFamily: 'Epilogue' } as const;

const buttonTextBase = {
  ...jakarta,
  fontWeight: '600',
  fontSize: 14,
  lineHeight: 20,
  letterSpacing: 0.14,
} as const;

const absoluteHorizontal = { position: 'absolute', left: 20, right: 20 } as const;

const centeredText = {
  position: 'absolute',
  width: CONTENT_WIDTH,
  textAlign: 'center',
} as const;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  screen: {
    flex: 1,
    width: '100%',
    maxWidth: SCREEN_WIDTH,
    alignSelf: 'center',
  },


  brandArea: {
    ...absoluteHorizontal,
    top: 0,
    height: 148,
    alignItems: 'center',
  },
  logoWrapper: {
    position: 'absolute',
    top: 16,
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlow: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FCD0D7',
    opacity: 0.7,
  },
  logoFrame: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#FBDBE1',
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  logoImage: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  brandTitle: {
    ...centeredText,
    ...epilogue,
    top: 80,
    fontWeight: '600',
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: COLORS.title,
  },
  brandSubtitle: {
    ...centeredText,
    ...buttonTextBase,
    top: 120,
    color: COLORS.body,
  },

  heroArea: {
    ...absoluteHorizontal,
    top: 148,
    height: 336,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroHaloBack: {
    position: 'absolute',
    width: 256,
    height: 256,
    borderRadius: 128,
    backgroundColor: 'rgba(252, 202, 211, 0.4)',
  },
  heroCard: {
    width: 320,
    height: 320,
    padding: 12,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#F9F1F2',
    backgroundColor: COLORS.white,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  heroImageWrap: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#FFF0F3',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroImageTint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255, 181, 195, 0.2)',
  },


  welcomeCopy: {
    ...absoluteHorizontal,
    top: 484,
    alignItems: 'center',
  },
  heading: {
    ...epilogue,
    width: CONTENT_WIDTH,
    fontWeight: '600',
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: -0.5,
    textAlign: 'center',
    color: COLORS.title,
  },
  description: {
    ...jakarta,
    marginTop: 3,
    width: 320,
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 23,
    textAlign: 'center',
    color: COLORS.body,
  },

  /* Action CTAs */
  actions: {
    ...absoluteHorizontal,
    top: 569.5,
    gap: 8,
  },
  primaryButton: {
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FF9DB4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E8637E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryButtonText: {
    ...buttonTextBase,
    fontSize: 16,
    color: COLORS.title,
  },
  buttonArrow: {
    marginLeft: 8,
    fontSize: 20,
    lineHeight: 20,
    color: COLORS.title,
  },
  secondaryButton: {
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#DFD3D3',
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...buttonTextBase,
    color: COLORS.muted,
  },
  sticker: {
    position: 'absolute',
    zIndex: 2,
  },
  buttonPressed: {
    opacity: 0.85,
  },

  /* Disclaimer */
  disclaimer: {
    ...absoluteHorizontal,
    top: 697.5,
    alignItems: 'center',
    paddingTop: 24,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  disclaimerTitle: {
    ...jakarta,
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.275,
    color: COLORS.muted,
  },
  disclaimerText: {
    ...jakarta,
    marginTop: 5,
    width: 288.8,
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.33,
    textAlign: 'center',
    color: COLORS.muted,
  },
});