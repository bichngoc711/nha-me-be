import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppSettings = {
  remindTasks: boolean;
  remindVaccine: boolean;
  remindDiary: boolean;
  remindExam: boolean;
  showOverdue: boolean;
};

export const SETTINGS_KEY = 'app_settings_v1';
export const DEFAULT_SETTINGS: AppSettings = {
  remindTasks: true,
  remindVaccine: true,
  remindDiary: true,
  remindExam: true,
  showOverdue: true,
};

export const loadAppSettings = async (): Promise<AppSettings> => {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return { ...DEFAULT_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveAppSettings = (s: AppSettings) =>
  AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(s)).catch(() => {});