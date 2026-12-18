import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { FamilyPermission, useFamily } from '../../screens/family/FamilyContext';
import { useMother } from '../../screens/mother-profile/MotherContext';
import { haptics } from '../../utils/haptics';

type IonName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; title: string; icon: IonName; activeIcon: IonName; needs?: FamilyPermission }[] = [
  { name: 'home', title: 'Trang chủ', icon: 'home-outline', activeIcon: 'home' },
  { name: 'vaccine', title: 'Tiêm chủng', icon: 'medkit-outline', activeIcon: 'medkit', needs: 'vaccination' },
  { name: 'diary', title: 'Nhật ký', icon: 'book-outline', activeIcon: 'book', needs: 'diaries' },
  { name: 'chatbot', title: 'Chatbot', icon: 'chatbubble-ellipses-outline', activeIcon: 'chatbubble-ellipses' },
  { name: 'profile', title: 'Cá nhân', icon: 'person-outline', activeIcon: 'person' },
];

export default function TabsLayout() {
  const { colors, type } = useTheme();
  const { mother } = useMother();
  const { can } = useFamily();
  const isRelative = mother?.role === 'relative';

  return (
    <Tabs
      screenListeners={{ tabPress: () => haptics.select() }}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: {
          fontFamily: type.caption.fontFamily,
          fontWeight: '600',
          fontSize: 11,
          letterSpacing: 0.2,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          paddingTop: 6,
        },
      }}
    >
      {TABS.map((t) => {
        const hidden = isRelative && !!t.needs && !can(t.needs);
        return (
          <Tabs.Screen
            key={t.name}
            name={t.name}
            options={{
              title: t.title,
              href: hidden ? null : undefined,
              tabBarAccessibilityLabel: t.title,
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? t.activeIcon : t.icon}
                  size={22}
                  color={String(color ?? colors.accent)}
                />
              ),
            }}
          />
        );
      })}
    </Tabs>
  );
}
