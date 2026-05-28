import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, EmergencyContact } from '../types';
import {
  signIn,
  signUp,
  signInAsGuest,
  logOut,
  onAuthChange,
  getUserProfile,
  saveUserProfile,
  updateUserProfile,
} from '../services/firebaseService';
import { User } from 'firebase/auth';

interface AuthState {
  user: User | null;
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
  isLoading: true,
  isGuest: false,
  error: null,

  initialize: () => {
    const unsubscribe = onAuthChange(async (user) => {
      if (user) {
        set({ user, isGuest: user.isAnonymous });
        try {
          const profile = await getUserProfile(user.uid);
          if (profile) {
            set({ profile, isLoading: false });
          } else if (!user.isAnonymous) {
            const newProfile: UserProfile = {
              uid: user.uid,
              name: user.displayName || 'User',
              email: user.email || '',
              phone: user.phoneNumber || '',
              emergencyContacts: [],
            };
            await saveUserProfile(newProfile);
            set({ profile: newProfile, isLoading: false });
          } else {
            set({
              profile: {
                uid: user.uid,
                name: 'Guest',
                email: '',
                phone: '',
                emergencyContacts: [],
              },
              isLoading: false,
            });
          }
        } catch {
          set({ isLoading: false });
        }
      } else {
        set({ user: null, profile: null, isGuest: false, isLoading: false });
      }
    });
    return unsubscribe;
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      await signIn(email, password);
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
      throw e;
    }
  },

  register: async (email, password, name) => {
    set({ isLoading: true, error: null });
    try {
      await signUp(email, password, name);
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
      throw e;
    }
  },

  loginAsGuest: async () => {
    set({ isLoading: true, error: null });
    try {
      await signInAsGuest();
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
      throw e;
    }
  },

  logout: async () => {
    await logOut();
    await AsyncStorage.removeItem('guest_profile');
    set({ user: null, profile: null, isGuest: false });
  },

  updateProfile: async (data) => {
    const { user, profile } = get();
    if (!user || !profile) return;
    const updated = { ...profile, ...data };
    await updateUserProfile(user.uid, data);
    set({ profile: updated });
  },

  addEmergencyContact: async (contact) => {
    const { profile, user } = get();
    if (!profile || !user) return;
    const newContact: EmergencyContact = {
      ...contact,
      id: `ec_${Date.now()}`,
    };
    const contacts = [...profile.emergencyContacts, newContact];
    await updateUserProfile(user.uid, { emergencyContacts: contacts });
    set({ profile: { ...profile, emergencyContacts: contacts } });
  },

  removeEmergencyContact: async (id) => {
    const { profile, user } = get();
    if (!profile || !user) return;
    const contacts = profile.emergencyContacts.filter((c) => c.id !== id);
    await updateUserProfile(user.uid, { emergencyContacts: contacts });
    set({ profile: { ...profile, emergencyContacts: contacts } });
  },

  setError: (error) => set({ error }),
}));
