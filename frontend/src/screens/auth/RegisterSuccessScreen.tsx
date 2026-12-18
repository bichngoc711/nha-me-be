import { MaterialIcons } from '@expo/vector-icons';
import { memo } from 'react';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type RegisterSuccessScreenProps = {

  maskedPhone?: string;
  onBackPress?: () => void;
  onHelpPress?: () => void;
  onProfilePress?: () => void;
  onSetupBabyPress?: () => void;
  onLaterPress?: () => void;
};

const COLORS = {
  white: '#FFFFFF',
  title: '#1B1C1A',
  body: '#524341',
  subtle: '#755660',
  muted: '#847370',
  primary: '#D44964',
  primarySoft: '#FDF2F4',
  primaryBorder: '#FCE2E7',
  accent: '#FF8D28',
  cta: '#FFB5C3',
  secondaryText: '#B85D6E',
} as const;

const SCREEN_WIDTH = 390;
const CONTENT_WIDTH = SCREEN_WIDTH - 40; 

function RegisterSuccessScreen({
  maskedPhone = '09••••••••12',
  onBackPress,
  onHelpPress,
  onProfilePress,
  onSetupBabyPress,
  onLaterPress,
}: RegisterSuccessScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={12}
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
              hitSlop={8}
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

       
        <View style={styles.emblemArea}>
          <View style={styles.emblemHalo} pointerEvents="none" />
          <View style={styles.emblemRing}>
            <View style={styles.emblemInner}>
              <MaterialIcons name="child-care" size={64} color={COLORS.accent} />
            </View>
            <View style={styles.checkBadge}>
              <MaterialIcons name="check" size={12} color={COLORS.white} />
            </View>
          </View>
        </View>

        {/* Title & Welcome message */}
        <View style={styles.titleArea}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              Chào mừng mẹ đến với gia đình Nhà Mẹ Bé 💕
            </Text>
          </View>
          <Text style={styles.heading}>Đăng ký thành công!</Text>
          <View style={styles.descriptionWrap}>

            <Text style={styles.descriptionSecondary}>
              Hãy bắt đầu thiết lập hồ sơ bé theo dõi sát từng cột mốc phát
              triển của con yêu.
            </Text>
          </View>
        </View>

        
        <View style={[styles.card, styles.accountCard]}>
          <View style={styles.accountInfo}>
            <View style={styles.accountIconCircle}>
              <MaterialIcons name="verified-user" size={20} color={COLORS.accent} />
            </View>
            <View>
              <Text style={styles.cardTitle}>Tài khoản chính</Text>
              <Text style={styles.accountPhone}>{maskedPhone}</Text>
            </View>
          </View>
          <View style={styles.securedBadge}>
            <MaterialIcons name="verified" size={12} color={COLORS.primary} />
            <Text style={styles.securedBadgeText}>Đã bảo mật</Text>
          </View>
        </View>

     
        <View style={[styles.card, styles.tipCard]}>
          <View style={styles.tipIconCircle}>
            <MaterialIcons name="favorite" size={16} color={COLORS.primary} />
          </View>
          <View style={styles.tipContent}>
            <Text style={styles.cardTitle}>Dành riêng cho mẹ</Text>
            <Text style={styles.tipText}>
              Bạn có thể thêm một hoặc nhiều hồ sơ bé và dễ dàng chuyển đổi
              linh hoạt bất cứ lúc nào.
            </Text>
          </View>
        </View>

     
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onSetupBabyPress}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialIcons name="add-circle-outline" size={17} color={COLORS.white} />
            <Text style={styles.primaryButtonText}>Thiết lập hồ sơ bé</Text>
            <MaterialIcons name="arrow-forward" size={14} color={COLORS.white} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onLaterPress}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Để sau</Text>
          </Pressable>
        </View>

      
      </View>
    </SafeAreaView>
  );
}

export default memo(RegisterSuccessScreen);


const jakarta = { fontFamily: 'Plus Jakarta Sans' } as const;
const epilogue = { fontFamily: 'Epilogue' } as const;

const absoluteHorizontal = { position: 'absolute', left: 20, right: 20 } as const;

const cardBase = {
  backgroundColor: COLORS.white,
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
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


  header: {
    ...absoluteHorizontal,
    top: 0,
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSide: {
    width: 72,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
  },
  headerTitle: {
    ...jakarta,
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.title,
  },
  profileButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FDE8EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emblemArea: {
    ...absoluteHorizontal,
    top: 62,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemHalo: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: 'rgba(244, 114, 182, 0.25)',
  },
  emblemRing: {
    width: 144,
    height: 144,
    borderRadius: 72,
    padding: 8,
    backgroundColor: '#FFE4E9',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  emblemInner: {
    flex: 1,
    borderRadius: 64,
    backgroundColor: '#FBF9F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    position: 'absolute',
    right: 8,
    bottom: -2,
    width: 26,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },

  titleArea: {
    ...absoluteHorizontal,
    top: 238,
    alignItems: 'center',
    gap: 4,
  },
  pill: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primarySoft,
  },
  pillText: {
    ...jakarta,
    fontWeight: '600',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.24,
    textAlign: 'center',
    color: COLORS.primary,
  },
  heading: {
    ...epilogue,
    fontWeight: '600',
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.7,
    textAlign: 'center',
    color: COLORS.title,
  },
  descriptionWrap: {
    width: 310,
    paddingTop: 4,
    gap: 4,
  },
  descriptionPrimary: {
    ...jakarta,
    fontWeight: '400',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: COLORS.body,
  },
  descriptionSecondary: {
    ...jakarta,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    color: COLORS.subtle,
  },

  /* Cards */
  card: {
    ...cardBase,
    ...absoluteHorizontal,
    padding: 16,
  },
  cardTitle: {
    ...jakarta,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
    color: COLORS.title,
  },


  accountCard: {
    top: 406,
    height: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accountIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FDE8EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountPhone: {
    ...jakarta,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.muted,
  },
  securedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 9999,
    backgroundColor: COLORS.primarySoft,
  },
  securedBadgeText: {
    ...jakarta,
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.22,
    color: COLORS.primary,
  },

  /* Tip card */
  tipCard: {
    top: 498,
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tipIconCircle: {
    marginTop: 2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FED7E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipContent: {
    flex: 1,
    gap: 1,
  },
  tipText: {
    ...jakarta,
    fontWeight: '400',
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.body,
  },


  actions: {
    ...absoluteHorizontal,
    bottom: 76,
    gap: 8,
  },
  primaryButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.cta,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#E85D75',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 4,
  },
  primaryButtonText: {
    ...jakarta,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
    color: COLORS.white,
  },
  secondaryButton: {
    height: 40,
    marginTop: 4,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...jakarta,
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.14,
    color: COLORS.secondaryText,
  },
  buttonPressed: {
    opacity: 0.85,
  },

  footer: {
    ...absoluteHorizontal,
    top: 746.25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    ...jakarta,
    width: 327,
    maxWidth: CONTENT_WIDTH - 20,
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.22,
    color: COLORS.muted,
  },
});