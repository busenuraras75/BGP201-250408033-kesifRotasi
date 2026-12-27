import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import * as FirebaseAuth from '@firebase/auth';
import type { Auth, Persistence } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

declare const process: { env: Record<string, string | undefined> };

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let firebaseDb: Firestore | null = null;
let firebaseStorage: FirebaseStorage | null = null;

const { getAuth, initializeAuth } = FirebaseAuth;
const { getReactNativePersistence } = FirebaseAuth as typeof FirebaseAuth & {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

function getFirebaseApp() {
  if (!isFirebaseConfigured) throw new Error('Firebase yapılandırması eksik. .env.local dosyasını kontrol et.');
  if (!firebaseApp) firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return firebaseApp;
}

export function getFirebaseAuth() {
  if (!firebaseAuth) {
    const app = getFirebaseApp();
    try {
      firebaseAuth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
    } catch {
      firebaseAuth = getAuth(app);
    }
  }
  return firebaseAuth;
}

export function getFirebaseDb() {
  if (!firebaseDb) firebaseDb = getFirestore(getFirebaseApp());
  return firebaseDb;
}

export function getFirebaseStorage() {
  if (!firebaseStorage) firebaseStorage = getStorage(getFirebaseApp());
  return firebaseStorage;
}
