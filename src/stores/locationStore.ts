import { create } from 'zustand';
import { Coordinates } from '../types';
import { getCurrentLocation, startLocationWatcher, stopLocationWatcher, getCountryCode } from '../services/locationService';
import { warmCache } from '../services/offlineService';

interface LocationState {
  coordinates: Coordinates | null;
  address: string;
  countryCode: string;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;

  initialize: () => Promise<void>;
  refresh: () => Promise<void>;
  setCoordinates: (coords: Coordinates) => void;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  coordinates: null,
  address: '',
  countryCode: 'IN',
  isLoading: false,
  error: null,
  hasPermission: false,

  initialize: async () => {
    set({ isLoading: true, error: null });
    try {
      const coords = await getCurrentLocation();
      const countryCode = await getCountryCode();
      set({ coordinates: coords, countryCode, hasPermission: true, isLoading: false });

      // Warm cache in background
      warmCache(coords).catch(() => {});

      // Start watcher
      startLocationWatcher((coords) => {
        set({ coordinates: coords });
      });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false, hasPermission: false });
    }
  },

  refresh: async () => {
    set({ isLoading: true });
    try {
      const coords = await getCurrentLocation();
      set({ coordinates: coords, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  setCoordinates: (coords) => set({ coordinates: coords }),
}));
