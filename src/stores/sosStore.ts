import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SOSEvent, Coordinates, ActivityRecord } from '../types';
import { reverseGeocode } from '../services/locationService';
import { sendSOSSms } from '../services/smsService';
import { speakSOSConfirmation, speakCancellation } from '../services/voiceService';
import { useAuthStore } from './authStore';

const ACTIVITY_KEY = 'activity_history';

interface SOSState {
  activeSOSEvent: SOSEvent | null;
  countdownActive: boolean;
  countdownSeconds: number;
  activityHistory: ActivityRecord[];
  isSending: boolean;

  startCountdown: (coords: Coordinates) => void;
  cancelCountdown: () => void;
  triggerSOS: (coords: Coordinates) => Promise<void>;
  resolveSOSEvent: () => void;
  loadActivity: () => Promise<void>;
  addActivity: (record: Omit<ActivityRecord, 'id' | 'timestamp'>) => Promise<void>;
  clearActivity: () => Promise<void>;
}

let countdownTimer: ReturnType<typeof setInterval> | null = null;

export const useSOSStore = create<SOSState>((set, get) => ({
  activeSOSEvent: null,
  countdownActive: false,
  countdownSeconds: 5,
  activityHistory: [],
  isSending: false,

  startCountdown: (coords) => {
    if (get().countdownActive) return;
    set({ countdownActive: true, countdownSeconds: 5 });

    countdownTimer = setInterval(() => {
      const current = get().countdownSeconds;
      if (current <= 1) {
        if (countdownTimer) clearInterval(countdownTimer);
        countdownTimer = null;
        set({ countdownActive: false });
        get().triggerSOS(coords);
      } else {
        set({ countdownSeconds: current - 1 });
      }
    }, 1000);
  },

  cancelCountdown: () => {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    set({ countdownActive: false, countdownSeconds: 5 });
    speakCancellation();
  },

  triggerSOS: async (coords) => {
    set({ isSending: true });
    try {
      const address = await reverseGeocode(coords);
      const sosEvent: SOSEvent = {
        id: `sos_${Date.now()}`,
        timestamp: Date.now(),
        coordinates: coords,
        address,
        status: 'active',
        contactsNotified: [],
      };

      set({ activeSOSEvent: sosEvent });

      const profile = useAuthStore.getState().profile;
      if (profile && profile.emergencyContacts.length > 0) {
        await sendSOSSms(
          profile.emergencyContacts,
          coords,
          profile.name
        );
        sosEvent.contactsNotified = profile.emergencyContacts.map((c) => c.id);
      }

      speakSOSConfirmation();

      await get().addActivity({
        type: 'sos',
        description: `SOS sent from ${address}`,
      });

      // Persist event
      await AsyncStorage.setItem(`sos_${sosEvent.id}`, JSON.stringify(sosEvent));
    } finally {
      set({ isSending: false });
    }
  },

  resolveSOSEvent: () => {
    const event = get().activeSOSEvent;
    if (event) {
      AsyncStorage.setItem(
        `sos_${event.id}`,
        JSON.stringify({ ...event, status: 'resolved' })
      ).catch(() => {});
    }
    set({ activeSOSEvent: null });
  },

  loadActivity: async () => {
    try {
      const raw = await AsyncStorage.getItem(ACTIVITY_KEY);
      const history: ActivityRecord[] = raw ? JSON.parse(raw) : [];
      set({ activityHistory: history });
    } catch {}
  },

  addActivity: async (record) => {
    const newRecord: ActivityRecord = {
      ...record,
      id: `activity_${Date.now()}`,
      timestamp: Date.now(),
    };
    const history = [newRecord, ...get().activityHistory].slice(0, 50);
    set({ activityHistory: history });
    await AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify(history));
  },

  clearActivity: async () => {
    await AsyncStorage.removeItem(ACTIVITY_KEY);
    set({ activityHistory: [] });
  },
}));
