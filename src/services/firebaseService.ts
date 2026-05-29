import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '../types';

const hasFirebaseConfig = !!(
  process.env.EXPO_PUBLIC_FIREBASE_API_KEY &&
  process.env.EXPO_PUBLIC_FIREBASE_API_KEY !== 'your_firebase_api_key_here'
);

let firebaseModule: any = null;

async function getFirebase() {
  if (!hasFirebaseConfig) return null;
  if (firebaseModule) return firebaseModule;
  try {
    const { initializeApp, getApps } = await import('firebase/app');
    const { getFirestore, doc, setDoc, getDoc } = await import('firebase/firestore');
    const {
      initializeAuth, getAuth, getReactNativePersistence,
      signInWithEmailAndPassword, createUserWithEmailAndPassword,
      signOut, onAuthStateChanged, signInAnonymously, updateProfile,
    } = await import('firebase/auth');
    const ReactNativeAsyncStorage = await import('@react-native-async-storage/async-storage');

    const firebaseConfig = {
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    };

    const existingApps = getApps();
    const app = existingApps.length === 0 ? initializeApp(firebaseConfig) : existingApps[0];
    const db = getFirestore(app);

    let auth;
    try {
      auth = initializeAuth(app, {
        persistence: getReactNativePersistence(ReactNativeAsyncStorage.default),
      });
    } catch {
      auth = getAuth(app);
    }

    firebaseModule = {
      auth, db, doc, setDoc, getDoc,
      signInWithEmailAndPassword, createUserWithEmailAndPassword,
      signOut, onAuthStateChanged, signInAnonymously, updateProfile,
    };
    return firebaseModule;
  } catch {
    return null;
  }
}

export async function signIn(email: string, password: string) {
  const fb = await getFirebase();
  if (!fb) return null;
  const result = await fb.signInWithEmailAndPassword(fb.auth, email, password);
  return result.user;
}

export async function signUp(email: string, password: string, name: string) {
  const fb = await getFirebase();
  if (!fb) return null;
  const result = await fb.createUserWithEmailAndPassword(fb.auth, email, password);
  await fb.updateProfile(result.user, { displayName: name });
  return result.user;
}

export async function signInAsGuest() {
  const fb = await getFirebase();
  if (!fb) return null;
  const result = await fb.signInAnonymously(fb.auth);
  return result.user;
}

export async function logOut() {
  const fb = await getFirebase();
  if (!fb) return;
  await fb.signOut(fb.auth);
}

export function onAuthChange(callback: (user: any) => void) {
  getFirebase().then((fb) => {
    if (!fb) {
      callback(null);
      return;
    }
    fb.onAuthStateChanged(fb.auth, callback);
  });
  return () => {};
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(`profile_${profile.uid}`, JSON.stringify(profile));
  const fb = await getFirebase();
  if (!fb) return;
  try {
    await fb.setDoc(fb.doc(fb.db, 'users', profile.uid), profile, { merge: true });
  } catch {}
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const fb = await getFirebase();
  if (fb) {
    try {
      const snap = await fb.getDoc(fb.doc(fb.db, 'users', uid));
      if (snap.exists()) return snap.data() as UserProfile;
    } catch {}
  }
  try {
    const raw = await AsyncStorage.getItem(`profile_${uid}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(`profile_${uid}`);
    const existing = raw ? JSON.parse(raw) : {};
    const updated = { ...existing, ...data };
    await AsyncStorage.setItem(`profile_${uid}`, JSON.stringify(updated));
  } catch {}
  const fb = await getFirebase();
  if (!fb) return;
  try {
    await fb.setDoc(fb.doc(fb.db, 'users', uid), data, { merge: true });
  } catch {}
}