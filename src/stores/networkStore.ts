import { create } from 'zustand';
import { startNetworkMonitor } from '../services/offlineService';

interface NetworkState {
  isOnline: boolean;
  initialize: () => () => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  isOnline: true,

  initialize: () => {
    return startNetworkMonitor((online) => {
      set({ isOnline: online });
    });
  },
}));
