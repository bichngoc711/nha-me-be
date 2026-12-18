import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, ReactNode } from 'react';
import { Image, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Theme } from '../constants/theme';
import { useStyles, useTheme } from '../context/ThemeContext';

type IonName = ComponentProps<typeof Ionicons>['name'];

export const layout = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { borderTopWidth: 1, borderTopColor: 'rgba(128, 128, 128, 0.2)' },
});

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => {
  const s = useStyles(makeStyles);
  return <View style={[s.card, style]}>{children}</View>;
};

export const Circle = ({
  size = 36, bg, children,
}: { size?: number; bg?: string; children: ReactNode }) => {
  const { colors, shadow } = useTheme();
  const s = useStyles(makeStyles);
  const fill = bg ?? colors.surface;
  return (
    <View
      style={[
        s.circle,
        { width: size, height: size, backgroundColor: fill },
        fill === colors.surface && shadow.soft,
      ]}
    >
      {children}
    </View>
  );
};


export const IconBubble = ({
  emoji, size = 44, bg, square, style,
}: {
  emoji: string;
  size?: number;
  bg?: string;
  square?: boolean;
  style?: StyleProp<ViewStyle>;
}) => {
  const { colors, shadow } = useTheme();
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: square ? size * 0.34 : size / 2,
          backgroundColor: bg ?? colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor: colors.surface,
        },
        shadow.soft,
        style,
      ]}
    >
      <Text style={{ fontSize: size * 0.5, lineHeight: size * 0.62, includeFontPadding: false }}>
        {emoji}
      </Text>
    </View>
  );
};

export const Link = ({ label, onPress }: { label: string; onPress?: () => void }) => {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} hitSlop={8} style={layout.row}>
      <Text style={s.linkText}>{label.replace(/^‹\s*/, '')}</Text>
      <Ionicons name="chevron-forward" size={12} color={colors.accent} />
    </Pressable>
  );
};

export const Pill = ({
  label, solid, tone = 'pink',
}: { label: string; solid?: boolean; tone?: 'pink' | 'yellow' }) => {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  const yellow = tone === 'yellow';
  const bg = solid ? colors.primary : yellow ? colors.secondarySoft : colors.tint;
  const fg = solid ? colors.onPrimary : yellow ? colors.onSecondary : colors.accent;
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <Text style={[s.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
};
export const SectionHeader = ({
  title, right, dot, emoji,
}: { title: string; right?: ReactNode; dot?: boolean; emoji?: string }) => {
  const s = useStyles(makeStyles);
  return (
    <View style={[layout.between, { paddingHorizontal: 4 }]}>
      <View style={layout.row}>
        {emoji && <Text style={s.titleEmoji}>{emoji}</Text>}
        <Text style={s.title}>{title}</Text>
        {dot && <View style={s.dotSmall} />}
      </View>
      {right}
    </View>
  );
};


export const IconButton = ({
  name, onPress, dot,
}: { name: IonName; onPress?: () => void; dot?: boolean }) => {
  const { colors } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.iconButton, pressed && s.pressed]}>
      <Ionicons name={name} size={20} color={colors.accent} />
      {dot && <View style={s.iconDot} />}
    </Pressable>
  );
};

export const Avatar = ({
  uri, size = 40, emoji = '🐣',
}: { uri?: string; size?: number; emoji?: string }) => {
  const { colors, radius } = useTheme();
  const s = useStyles(makeStyles);
  return (
    <View style={s.avatarRing}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size, borderRadius: radius.pill }} />
      ) : (
        <IconBubble emoji={emoji} size={size} bg={colors.tint} style={{ borderWidth: 0 }} />
      )}
    </View>
  );
};

const makeStyles = ({ colors, radius, shadow, type, isDark }: Theme) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
      ...shadow.card,
    },
    circle: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },

    title: { ...type.h2, fontSize: 15, lineHeight: 22, letterSpacing: -0.375 },
    titleEmoji: { fontSize: 16, marginRight: 6 },
    linkText: { ...type.label, color: colors.accent, fontSize: 12 },

    pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
    pillText: { fontFamily: type.caption.fontFamily, fontWeight: '700', fontSize: 10, lineHeight: 15 },

    dotSmall: { width: 7, height: 7, borderRadius: radius.pill, backgroundColor: colors.primary, marginLeft: 6 },

    iconButton: {
      width: 42, height: 42, borderRadius: radius.pill, backgroundColor: colors.surface,
      alignItems: 'center', justifyContent: 'center',
      borderWidth: isDark ? 1 : 0, borderColor: colors.border,
      ...shadow.soft,
    },
    pressed: { transform: [{ scale: 0.94 }], opacity: 0.9 },
    iconDot: {
      position: 'absolute', top: 9, right: 10, width: 10, height: 10, borderRadius: radius.pill,
      backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.surface,
    },

    avatarRing: { padding: 2, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.tint },
  });