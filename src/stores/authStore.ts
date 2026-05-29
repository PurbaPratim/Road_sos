import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, EmergencyContact } from '../types';

const PROFILE_KEY = 'user_profile';

interface AuthState {
  user: null;
  profile: UserProfile | null;
  isLoading: boolean;
  isGuest: boolean;
  error: string | null;

  initialize: () => () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  addEmergencyContact: (contact: Omit<EmergencyContact, 'id'>) => Promise<void>;
  removeEmergencyContact: (id: string) => Promise<void>;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  isLoading: false,
  isGuest: true,
  error: null,

  initialize: () => {
    // Load profile from local storage on app start
    AsyncStorage.getItem(PROFILE_KEY).then((raw) => {
      if (raw) {
        const profile = JSON.parse(raw);
        set({ profile, isLoading: false });
      } else {
        // Create a default guest profile
        const defaultProfile: UserProfile = {
          uid: `local_${Date.now()}`,
          name: 'User',
          email: '',
          phone: '',
          emergencyContacts: [],
        };
        AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(defaultProfile));
        set({ profile: defaultProfile, isLoading: false });
      }
    });
    return () => {};
  },

  login: async (email, password) => {
    // Local mode — just update name from email
    const profile = get().profile;
    if (profile) {
      const updated = { ...profile, email };
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
      set({ profile: updated });
    }
  },

  register: async (email, password, name) => {
    const newProfile: UserProfile = {
      uid: `local_${Date.now()}`,
      name,
      email,
      phone: '',
      emergencyContacts: [],
    };
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(newProfile));
    set({ profile: newProfile });
  },

  loginAsGuest: async () => {
    const profile = get().profile;
    if (!profile) {
      const guestProfile: UserProfile = {
        uid: `guest_${Date.now()}`,
        name: 'Guest',
        email: '',
        phone: '',
        emergencyContacts: [],
      };
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(guestProfile));
      set({ profile: guestProfile, isGuest: true });
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem(PROFILE_KEY);
    set({ user: null, profile: null, isGuest: true });
  },

  updateProfile: async (data) => {
    const profile = get().profile;
    if (!profile) return;
    const updated = { ...profile, ...data };
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    set({ profile: updated });
  },

  addEmergencyContact: async (contact) => {
    const profile = get().profile;
    if (!profile) return;
    const newContact: EmergencyContact = {
      ...contact,
      id: `ec_${Date.now()}`,
    };
    const contacts = [...profile.emergencyContacts, newContact];
    const updated = { ...profile, emergencyContacts: contacts };
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    set({ profile: updated });
  },

  removeEmergencyContact: async (id) => {
    const profile = get().profile;
    if (!profile) return;
    const contacts = profile.emergencyContacts.filter((c) => c.id !== id);
    const updated = { ...profile, emergencyContacts: contacts };
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    set({ profile: updated });
  },

  setError: (error) => set({ error }),
}));