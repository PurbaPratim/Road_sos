import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = 'app_settings';

interface Settings {
  theme: 'light' | 'dark' | 'system';
  highContrast: boolean;
  voiceSOS: boolean;
  largeFonts: boolean;
  hapticFeedback: boolean;
  autoShareLocation: boolean;
  language: string;
  searchRadius: number; // km
}

interface SettingsState {
  settings: Settings;
  isLoaded: boolean;
  load: () => Promise<void>;
  update: (partial: Partial<Settings>) => Promise<void>;
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  highContrast: false,
  voiceSOS: false,
  largeFonts: false,
  hapticFeedback: true,
  autoShareLocation: false,
  language: 'en',
  searchRadius: 10,
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoaded: false,

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        set({ settings: { ...DEFAULT_SETTINGS, ...saved }, isLoaded: true });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },

  update: async (partial) => {
    const current = get().settings;
    const updated = { ...current, ...partial };
    set({ settings: updated });
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  },
}));
