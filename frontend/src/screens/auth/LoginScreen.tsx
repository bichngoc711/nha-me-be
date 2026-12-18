import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type LoginScreenProps = {
  onBack?: () => void;
  onSubmit?: (data: { value: string; password: string }) => void;
  onRegisterPress?: () => void;
  loading?: boolean;
};

export default function LoginScreen({
  onBack,
  onSubmit,
  onRegisterPress,
  loading = false,
}: LoginScreenProps) {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const canSubmit = account.trim().length > 0 && password.length > 0 && !loading;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit?.({ value: account.trim(), password });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
      
          <Text style={styles.headerTitle}>Đăng nhập</Text>
        </View>

        {/* Logo & Welcome */}
        <View style={styles.welcomeSection}>
          <View style={styles.logoWrap}>
            <View style={styles.logoRing}>
              <Image
                source={require('../../../assets/images/logo.png')}
                style={styles.logoImage}
              />
            </View>
            <View style={styles.logoBadge}>
              <Ionicons name="heart" size={12} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.brandLabel}>NHÀ MẸ BÉ</Text>
          <Text style={styles.welcomeTitle}>Chào mừng mẹ quay lại</Text>
          <Text style={styles.welcomeSubtitle}>
            Đăng nhập để tiếp tục theo dõi hành trình khôn lớn của bé yêu.
          </Text>
        </View>

        {/* Main Card */}
        <View style={styles.mainCard}>
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Email / Số điện thoại</Text>
              <Text style={styles.requiredMark}>*</Text>
            </View>
            <View style={styles.emailInputRow}>
              <TextInput
                style={styles.textInput}
                placeholder="Nhập email hoặc số điện thoại"
                placeholderTextColor="rgba(132, 115, 112, 0.6)"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={account}
                onChangeText={setAccount}
              />
              <Ionicons name="person-outline" size={15} color="#FFB5C3" />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Mật khẩu</Text>
              <Text style={styles.requiredMark}>*</Text>
            </View>
            <View style={styles.passwordInputRow}>
              <TextInput
                style={styles.passwordTextInput}
                placeholder="Nhập mật khẩu"
                placeholderTextColor="rgba(132, 115, 112, 0.6)"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable
                style={styles.eyeButton}
                onPress={() => setShowPassword((prev) => !prev)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color="#FFB5C3"
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.utilityRow}>
            <Pressable
              style={styles.rememberRow}
              onPress={() => setRememberMe((prev) => !prev)}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
              </View>
              <Text style={styles.rememberText}>Ghi nhớ mật khẩu</Text>
            </Pressable>
          </View>

          <Pressable
            style={[
              styles.primaryButton,
              !canSubmit && styles.primaryButtonDisabled,
              loading && { opacity: 0.6 },
            ]}
            disabled={!canSubmit}
            onPress={handleSubmit}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </Text>
            <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
          </Pressable>

          <View style={styles.trustRow}>
            <Ionicons name="shield-checkmark" size={13} color="#FFB5C3" />
            <Text style={styles.trustText}>
              Dữ liệu sức khỏe của mẹ & bé được bảo vệ tối đa
            </Text>
          </View>
        </View>

        {/* Divider & Quick login */}
        <View style={styles.dividerSection}>
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Hoặc đăng nhập nhanh bằng</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.quickLoginRow}>
            <Pressable style={styles.faceIdButton}>
              <View style={styles.faceIdBadge}>
                <Text style={styles.faceIdBadgeText}>NHANH</Text>
              </View>
              <Ionicons name="scan-outline" size={20} color="#FFB5C3" />
              <Text style={styles.faceIdText}>Face ID</Text>
            </Pressable>

            <Pressable style={styles.quickButton}>
              <Ionicons name="logo-google" size={20} color="#4285F4" />
              <Text style={styles.quickButtonText}>Google</Text>
            </Pressable>

            <Pressable style={styles.quickButton}>
              <Ionicons name="logo-apple" size={20} color="#1B1C1A" />
              <Text style={styles.quickButtonText}>Apple</Text>
            </Pressable>

            <Pressable style={styles.quickButton}>
              <View style={styles.zaloBadge}>
                <Text style={styles.zaloBadgeText}>Z</Text>
              </View>
              <Text style={styles.quickButtonText}>Zalo</Text>
            </Pressable>
          </View>
        </View>

        <Pressable style={styles.footerRow} onPress={onRegisterPress}>
          <Text style={styles.footerText}>Chưa có tài khoản?</Text>
          <Text style={styles.footerLink}>Đăng ký ngay</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FBF9F5',
  },
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerTitle: {
    fontFamily: 'Epilogue',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 26,
    color: '#1B1C1A',
    marginLeft: 4,
    flex: 1,
  },

  /* Welcome section */
  welcomeSection: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 24,
  },
  logoWrap: {
    width: 80,
    height: 80,
    marginBottom: 8,
  },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FCEBE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  logoBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFB5C3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLabel: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: '#FFB5C3',
    marginBottom: 4,
  },
  welcomeTitle: {
    fontFamily: 'Epilogue',
    fontWeight: '600',
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: '#1B1C1A',
    textAlign: 'center',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 18,
    color: '#7A5E67',
    textAlign: 'center',
    maxWidth: 280,
  },

  /* Main Card */
  mainCard: {
    padding: 24,
    gap: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    shadowColor: '#422831',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 6,
    marginBottom: 24,
  },
  inputGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  label: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.24,
    color: '#524341',
  },
  requiredMark: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '700',
    fontSize: 12,
    lineHeight: 16,
    color: '#FFB5C3',
  },

  emailInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 52,
    paddingHorizontal: 16,
    backgroundColor: '#F5F3EF',
    borderRadius: 9999,
  },
  textInput: {
    flex: 1,
    fontFamily: 'Be Vietnam Pro',
    fontSize: 14,
    lineHeight: 18,
    color: '#1B1C1A',
    padding: 0,
  },

  passwordInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 16,
    backgroundColor: '#F5F3EF',
    borderRadius: 9999,
  },
  passwordTextInput: {
    flex: 1,
    fontFamily: 'Be Vietnam Pro',
    fontSize: 14,
    lineHeight: 18,
    color: '#1B1C1A',
    padding: 0,
  },
  eyeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },

  utilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DDD0D2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#FFB5C3',
    borderColor: '#FFB5C3',
  },
  rememberText: {
    fontFamily: 'Be Vietnam Pro',
    fontSize: 12,
    lineHeight: 18,
    color: '#524341',
  },

  primaryButton: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E85D75',
    borderRadius: 9999,
    marginTop: 8,
    shadowColor: '#E85D75',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 4,
  },
  primaryButtonDisabled: {
    backgroundColor: '#FFB5C3',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonText: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
    color: '#FFFFFF',
  },

  trustRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  trustText: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.22,
    color: '#7A5E67',
  },

  dividerSection: {
    marginBottom: 24,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(238, 217, 211, 0.6)',
  },
  dividerText: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.22,
    color: '#7A5E67',
  },

  quickLoginRow: {
    flexDirection: 'row',
    gap: 12,
  },
  faceIdButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 64,
    backgroundColor: '#FDF2F4',
    borderWidth: 2,
    borderColor: '#FFB5C3',
    borderRadius: 16,
  },
  faceIdBadge: {
    position: 'absolute',
    top: -8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#FFB5C3',
    borderRadius: 9999,
  },
  faceIdBadgeText: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '700',
    fontSize: 9,
    letterSpacing: 0.45,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  },
  faceIdText: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '700',
    fontSize: 11,
    color: '#FFB5C3',
  },
  quickButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 64,
    backgroundColor: '#FDF2F4',
    borderWidth: 1,
    borderColor: '#FCE7EB',
    borderRadius: 16,
  },
  quickButtonText: {
    fontFamily: 'Be Vietnam Pro',
    fontSize: 10,
    color: '#7A5E67',
  },
  zaloBadge: {
    width: 20,
    height: 20,
    borderRadius: 9999,
    backgroundColor: '#0068FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zaloBadgeText: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '700',
    fontSize: 10,
    color: '#FFFFFF',
  },

  /* Footer */
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontFamily: 'Be Vietnam Pro',
    fontSize: 14,
    lineHeight: 22,
    color: '#524341',
  },
  footerLink: {
    fontFamily: 'Be Vietnam Pro',
    fontWeight: '700',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
    textDecorationLine: 'underline',
    color: '#FFB5C3',
  },
});