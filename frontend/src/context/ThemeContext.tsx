import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { createContext, Fragment, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { applyThemeMode, buildTheme, Theme, ThemeMode } from '../constants/theme';

const STORAGE_KEY = 'app.themeMode';

type ThemeContextValue = Theme & {
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  ...buildTheme('light'),
  setMode: () => {},
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [ready, setReady] = useState(false);

 
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark') {
          applyThemeMode(saved); 
          setModeState(saved);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    applyThemeMode(next);
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const toggle = useCallback(() => setMode(mode === 'dark' ? 'light' : 'dark'), [mode, setMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({ ...buildTheme(mode), setMode, toggle }),
    [mode, setMode, toggle],
  );

  if (!ready) return null;
  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={value.isDark ? 'light' : 'dark'} />
      <ModeContext.Provider value={mode}>{children}</ModeContext.Provider>
    </ThemeContext.Provider>
  );
}

const ModeContext = createContext<ThemeMode>('light');

/** Remount chỉ phần UI khi đổi theme (các màn còn dùng `colors` tĩnh); provider dữ liệu bên ngoài được giữ nguyên. */
export function ThemeBoundary({ children }: { children: ReactNode }) {
  const mode = useContext(ModeContext);
  return <Fragment key={mode}>{children}</Fragment>;
}

export const useTheme = () => useContext(ThemeContext);

export const useStyles = <T,>(factory: (t: Theme) => T): T => {
  const t = useTheme();
  return useMemo(() => factory(t), [t, factory]);
};