import { MaterialIcons } from '@expo/vector-icons';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextStyle,
} from 'react-native';

type OtpScreenProps = {
  maskedContact?: string;
  resendSeconds?: number;
  loading?: boolean;
  onBackPress?: () => void;
  onHelpPress?: () => void;
  onProfilePress?: () => void;
  onChangeContactPress?: () => void;
  onResendPress?: () => void;
  onVerifyPress?: (code: string) => void;
};


const OTP_LENGTH = 6;
const SLOTS = Array.from({ length: OTP_LENGTH }, (_, i) => i);
const MAX_WIDTH = 390;

const COLORS = {
  white: '#FFFFFF',
  title: '#1B1C1A',
  body: '#524341',
  dark: '#3B232A',
  pink: '#FFB5C3',
  primary: '#D44964',
  pinkSoft: '#FCE7EB',
  boxBg: '#F5F3EF',
  green: '#1E6F43',
  greenBg: '#F0FBF4',
  online: '#22C55E',
  buttonPink: '#EE86A8',
  buttonDisabled: '#EDE6E7',
  buttonTextDisabled: '#B8A9AC',
} as const;

const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;

const type = (
  fontFamily: 'Epilogue' | 'Plus Jakarta Sans',
  fontSize: number,
  lineHeight: number,
  fontWeight: TextStyle['fontWeight'],
  color: string,
  letterSpacing?: number,
): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  fontWeight,
  color,
  ...(letterSpacing !== undefined && { letterSpacing }),
});

const softShadow = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
} as const;

const center = {
  alignItems: 'center',
  justifyContent: 'center',
} as const;

const row = {
  flexDirection: 'row',
  alignItems: 'center',
} as const;

const pad2 = (n: number) => String(n).padStart(2, '0');
const formatTime = (s: number) => `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;

function useCountdown(initial: number) {
  const [seconds, setSeconds] = useState(initial);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const reset = useCallback(() => setSeconds(initial), [initial]);

  return [seconds, reset] as const;
}

const Illustration = memo(function Illustration() {
  return (
    <View style={styles.illustration}>
      <View style={styles.illustrationInner}>
        <MaterialIcons name="health-and-safety" size={28} color={COLORS.pink} />
      </View>

      <View style={[styles.sparkle, styles.sparkleTopRight]}>
        <MaterialIcons name="favorite" size={11} color={COLORS.pink} />
      </View>

      <View style={[styles.sparkle, styles.sparkleBottomLeft]}>
        <MaterialIcons name="auto-awesome" size={10} color={COLORS.pink} />
      </View>
    </View>
  );
});

type OtpBoxesProps = {
  value: string;
  focused: boolean;
  onChange: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
};

const OtpBoxes = memo(function OtpBoxes({
  value,
  focused,
  onChange,
  onFocus,
  onBlur,
}: OtpBoxesProps) {
  return (
    <View style={styles.otpWrap}>
      <View style={styles.otpRow} pointerEvents="none">
        {SLOTS.map((i) => {
          const digit = value[i];
          const active = focused && i === value.length;

          return (
            <View key={i} style={[styles.otpBox, active && styles.otpBoxActive]}>
              {digit ? (
                <Text style={styles.otpDigit}>{digit}</Text>
              ) : active ? (
                <View style={styles.otpCursor} />
              ) : (
                <View style={styles.otpDot} />
              )}
            </View>
          );
        })}
      </View>


      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        style={styles.hiddenInput}
        keyboardType="number-pad"
        maxLength={OTP_LENGTH}
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        caretHidden
        autoFocus
        accessibilityLabel="Nhập mã xác thực 6 chữ số"
      />
    </View>
  );
});


function OtpScreen({
  maskedContact = 'ab•••@gmail.com',
  resendSeconds = 60,
  loading = false,
  onBackPress,
  onHelpPress,
  onProfilePress,
  onChangeContactPress,
  onResendPress,
  onVerifyPress,
}: OtpScreenProps) {
  const [otp, setOtp] = useState('');
  const [focused, setFocused] = useState(true);

  const [seconds, resetTimer] = useCountdown(resendSeconds);

  const otpRef = useRef(otp);
  otpRef.current = otp;

  const canResend = seconds === 0;
  const isComplete = otp.length === OTP_LENGTH;
  const canVerify = isComplete && !loading;

  const handleChange = useCallback((text: string) => {
    setOtp(text.replace(/\D/g, '').slice(0, OTP_LENGTH));
  }, []);

  const handleFocus = useCallback(() => setFocused(true), []);
  const handleBlur = useCallback(() => setFocused(false), []);

  const handleResend = useCallback(() => {
    if (!canResend) return;
    resetTimer();
    setOtp('');
    onResendPress?.();
  }, [canResend, resetTimer, onResendPress]);

  const handleVerify = useCallback(() => {
    if (otpRef.current.length !== OTP_LENGTH) return;
    onVerifyPress?.(otpRef.current);
  }, [onVerifyPress]);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          hitSlop={HIT_SLOP}
          onPress={onBackPress}
          style={styles.headerSide}
        >
          <MaterialIcons name="chevron-left" size={28} color={COLORS.primary} />
        </Pressable>

        <Text style={styles.headerTitle}>Tạo Tài Khoản</Text>

        <View style={[styles.headerSide, styles.headerRight]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Trợ giúp"
            hitSlop={HIT_SLOP}
            onPress={onHelpPress}
          >
            <MaterialIcons name="help-outline" size={20} color={COLORS.title} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hồ sơ"
            onPress={onProfilePress}
            style={styles.profileButton}
          >
            <MaterialIcons name="person-outline" size={18} color={COLORS.primary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        {/* Main card */}
        <View style={styles.card}>
          <Illustration />

          <Text style={styles.heading}>Nhập mã xác thực</Text>

          <Text style={styles.description}>
            Chúng tôi đã gửi mã bảo mật 6 chữ số qua email:
          </Text>

          <View style={styles.contactPill}>
            <MaterialIcons name="mail-outline" size={17} color={COLORS.pink} />
            <Text style={styles.contactText} numberOfLines={1}>
              {maskedContact}
            </Text>
            <View style={styles.onlineDot} />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onChangeContactPress}
            style={styles.changeContact}
          >
            <MaterialIcons name="edit" size={13} color={COLORS.pink} />
            <Text style={styles.changeContactText}>Thay đổi email</Text>
          </Pressable>

          <View style={styles.banner}>
            <MaterialIcons name="check-circle-outline" size={13} color={COLORS.green} />
            <Text style={styles.bannerText}>Mã xác thực đã được gửi tới email của bạn</Text>
          </View>

          <OtpBoxes
            value={otp}
            focused={focused}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />

          {/* Resend OTP */}
          <View style={styles.resend}>
            <View style={styles.timerRow}>
              <MaterialIcons name="schedule" size={14} color={COLORS.pink} />
              <Text style={styles.timerLabel}>Gửi lại mã mới sau:</Text>
              <Text style={styles.timerValue}>{formatTime(seconds)}</Text>
            </View>

            <View style={styles.noCodeRow}>
              <Text style={styles.noCodeText}>Không nhận được email? Kiểm tra cả mục Spam.</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canResend }}
              disabled={!canResend}
              onPress={handleResend}
            >
              <Text style={[styles.resendLink, canResend && styles.resendLinkActive]}>
                Gửi lại mã ngay
              </Text>
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canVerify }}
            disabled={!canVerify}
            onPress={handleVerify}
            style={({ pressed }) => [
              styles.primaryButton,
              !canVerify && styles.primaryButtonDisabled,
              pressed && canVerify && styles.pressed,
            ]}
          >
            <Text
              style={[styles.primaryButtonText, !canVerify && styles.primaryButtonTextDisabled]}
            >
              {loading ? 'Đang xác nhận...' : 'Xác nhận & Hoàn tất'}
            </Text>

            <MaterialIcons
              name="arrow-forward"
              size={14}
              color={canVerify ? COLORS.white : COLORS.buttonTextDisabled}
            />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default memo(OtpScreen);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.white },
  header: {
    ...row,
    height: 64,
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  headerSide: { width: 72 },
  headerRight: { ...row, justifyContent: 'flex-end', gap: 12 },
  headerTitle: type('Plus Jakarta Sans', 16, 24, '600', COLORS.title),
  profileButton: {
    ...center,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FDE8EC',
  },

  
  scroll: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingBottom: 32,
  },


  card: {
    alignItems: 'center',
    padding: 16,
    paddingBottom: 27,
    borderRadius: 32,
    backgroundColor: COLORS.white,
    shadowColor: '#865046',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },


  illustration: {
    ...center,
    width: 80,
    height: 80,
    marginBottom: 20,
    borderRadius: 40,
    backgroundColor: '#FFE9ED',
    shadowColor: '#E85D75',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  illustrationInner: {
    ...center,
    ...softShadow,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.white,
  },
  sparkle: { ...center, ...softShadow, position: 'absolute' },
  sparkleTopRight: {
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.pinkSoft,
  },
  sparkleBottomLeft: {
    bottom: 0,
    left: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFE0E6',
  },

 
  heading: {
    ...type('Epilogue', 22, 30, '600', COLORS.title, -0.22),
    marginBottom: 6,
    textAlign: 'center',
  },
  description: {
    ...type('Plus Jakarta Sans', 13, 18, '400', COLORS.body),
    width: 280,
    textAlign: 'center',
  },


  contactPill: {
    ...row,
    ...softShadow,
    maxWidth: '100%',
    height: 44,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 16,
    gap: 8,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#FBDBE2',
    backgroundColor: '#FDF5F7',
  },
  contactText: {
    ...type('Epilogue', 15, 22, '600', COLORS.dark, 0.2),
    flexShrink: 1,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.online,
  },
  changeContact: {
    ...row,
    height: 24,
    paddingHorizontal: 10,
    gap: 4,
    borderRadius: 9999,
  },
  changeContactText: type('Plus Jakarta Sans', 12, 16, '600', COLORS.pink, 0.24),

  banner: {
    ...row,
    ...center,
    alignSelf: 'stretch',
    height: 44,
    marginTop: 16,
    paddingHorizontal: 12,
    gap: 6,
    borderRadius: 9999,
    backgroundColor: COLORS.greenBg,
  },
  bannerText: {
    ...type('Plus Jakarta Sans', 11, 14, '500', COLORS.green, 0.22),
    flexShrink: 1,
    textAlign: 'center',
  },

  otpWrap: { alignSelf: 'stretch', height: 56, marginVertical: 24 },
  otpRow: { flex: 1, flexDirection: 'row', gap: 6 },
  otpBox: { ...center, flex: 1, backgroundColor: COLORS.boxBg },
  otpBoxActive: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.pink,
    shadowColor: '#E85D75',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  otpDigit: type('Epilogue', 22, 30, '600', COLORS.title, -0.22),
  otpCursor: {
    width: 2,
    height: 24,
    borderRadius: 1,
    backgroundColor: COLORS.pink,
  },
  otpDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(215, 194, 190, 0.6)',
  },
  hiddenInput: { ...StyleSheet.absoluteFill, opacity: 0 },

  resend: { alignItems: 'center', paddingTop: 4, paddingBottom: 12, gap: 6 },
  timerRow: { ...row, height: 26, gap: 6 },
  timerLabel: type('Plus Jakarta Sans', 12, 16, '600', COLORS.body, 0.24),
  timerValue: {
    ...type('Epilogue', 18, 26, '600', COLORS.pink, 0.24),
    fontVariant: ['tabular-nums'],
  },
  noCodeRow: { ...row, gap: 4 },
  noCodeText: {
    ...type('Plus Jakarta Sans', 11, 14, '500', '#7B5863', 0.22),
    textAlign: 'center',
  },
  resendLink: {
    ...type('Plus Jakarta Sans', 12, 16, '600', COLORS.pink, 0.24),
    textDecorationLine: 'underline',
  },
  resendLinkActive: { color: COLORS.primary },


  primaryButton: {
    ...row,
    ...center,
    alignSelf: 'stretch',
    height: 56,
    gap: 8,
    borderRadius: 28,
    backgroundColor: COLORS.buttonPink,
    shadowColor: '#E85D75',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 5,
  },
  primaryButtonDisabled: {
    backgroundColor: COLORS.buttonDisabled,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonText: type('Plus Jakarta Sans', 14, 20, '600', COLORS.white, 0.35),
  primaryButtonTextDisabled: { color: COLORS.buttonTextDisabled },
  pressed: { opacity: 0.85 },
});