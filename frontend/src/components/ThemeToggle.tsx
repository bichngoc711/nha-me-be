import { StyleSheet, Switch, Text, View } from 'react-native';
import { Theme } from '../constants/theme';
import { useStyles, useTheme } from '../context/ThemeContext';
import { IconBubble } from './common';

export default function ThemeToggle() {
  const { isDark, toggle, colors } = useTheme();
  const s = useStyles(makeStyles);

  return (
    <View style={s.row}>
      <IconBubble emoji={isDark ? '🌙' : '☀️'} size={42} bg={colors.soft} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.title}>Chế độ tối</Text>
        <Text style={s.sub}>{isDark ? 'Đang bật giao diện đen trắng' : 'Đang dùng giao diện sáng'}</Text>
      </View>
      <Switch
        value={isDark}
        onValueChange={toggle}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={isDark ? colors.onPrimary : '#FFFFFF'}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

const makeStyles = ({ colors, radius, type }: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    title: { ...type.label, fontSize: 14, color: colors.text },
    sub: { ...type.body, fontSize: 11 },
  });