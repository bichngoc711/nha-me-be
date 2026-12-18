import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking, Text, View } from 'react-native';
import { useMother } from './MotherContext';

export type SocialPlatform = 'zalo' | 'messenger' | 'instagram' | 'facebook';

export type SocialLink = {
  id: string;
  platform: SocialPlatform;
  displayName: string;
  url: string;
  username: string;
};

export type LinkInput = Omit<SocialLink, 'id'> & { id?: string };

type Ctx = {
  links: SocialLink[];
  saveLink: (input: LinkInput) => string;
  removeLink: (id: string) => void;
  ready: boolean;
};

const KEY_PREFIX = 'social_links_v2';

const LinksContext = createContext<Ctx | null>(null);

export function LinksProvider({ children }: { children: ReactNode }) {
  const { mother } = useMother();
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [ready, setReady] = useState(false);
  const accountId = mother ? mother.id ?? mother.email ?? mother.phone ?? null : null;
  const storageKey = accountId ? `${KEY_PREFIX}:${accountId}` : null;
  const keyRef = useRef<string | null>(storageKey);
  keyRef.current = storageKey;
  const dirtyRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLinks([]);
    setReady(false);

    if (!storageKey) {
      setReady(true);
      return;
    }

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const parsed: SocialLink[] = raw ? JSON.parse(raw) : [];
        if (!cancelled) setLinks(parsed);
      } catch {}
      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    const key = keyRef.current;
    if (key) AsyncStorage.setItem(key, JSON.stringify(links)).catch(() => {});
  }, [links]);

  const saveLink = useCallback((input: LinkInput) => {
    const id = input.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const item: SocialLink = { ...input, id };
    dirtyRef.current = true;
    setLinks((prev) => {
      const next = prev.some((l) => l.id === id) ? prev.map((l) => (l.id === id ? item : l)) : [...prev, item];
      return next;
    });
    return id;
  }, []);

  const removeLink = useCallback((id: string) => {
    dirtyRef.current = true;
    setLinks((prev) => {
      const next = prev.filter((l) => l.id !== id);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ links, saveLink, removeLink, ready }), [links, saveLink, removeLink, ready]);
  return <LinksContext.Provider value={value}>{children}</LinksContext.Provider>;
}

export function useLinks() {
  const ctx = useContext(LinksContext);
  if (!ctx) throw new Error('useLinks phải nằm trong <LinksProvider>');
  return ctx;
}

export function PlatformIcon({ platform, size = 18 }: { platform: SocialPlatform; size?: number }) {
  if (platform === 'zalo') {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.26,
          backgroundColor: '#0068FF',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={{
            color: '#FFFFFF',
            fontWeight: '900',
            fontSize: size * 0.4,
            letterSpacing: -0.5,
            includeFontPadding: false,
          }}
        >
          Zalo
        </Text>
      </View>
    );
  }
  const m = {
    facebook: { icon: 'logo-facebook', color: '#1877F2' },
    instagram: { icon: 'logo-instagram', color: '#E1306C' },
    messenger: { icon: 'chatbubble', color: '#A334FA' },
  }[platform] as { icon: any; color: string };
  return <Ionicons name={m.icon} size={size} color={m.color} />;
}

const toUrl = (platform: SocialPlatform, raw: string) => {
  const v = raw.trim();
  if (/^https?:\/\//i.test(v)) return v;
  if (platform === 'zalo' && /^\+?\d{8,15}$/.test(v)) return `https://zalo.me/${v.replace('+', '')}`;
  return `https://${v.replace(/^\/+/, '')}`;
};

export const openLink = async (link: SocialLink) => {
  if (!link.url.trim()) {
    Alert.alert('Chưa có đường dẫn', 'Mẹ nhấn giữ vào liên kết để thêm đường dẫn nhé.');
    return;
  }
  const url = toUrl(link.platform, link.url);
  try {
    await Linking.openURL(url);
  } catch (e: any) {
    Alert.alert('Không mở được liên kết', `${url}\n\n${e?.message ?? ''}`);
  }
};