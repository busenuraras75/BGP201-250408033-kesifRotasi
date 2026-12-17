import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { getFirebaseAuth } from '../config/firebase';

export type AuthUser = User;

export function subscribeToAuth(callback: (user: AuthUser | null) => void) { return onAuthStateChanged(getFirebaseAuth(), callback); }
export async function registerWithEmail(email: string, password: string) { return (await createUserWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)).user; }
export async function loginWithEmail(email: string, password: string) { return (await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)).user; }
export function logout() { return signOut(getFirebaseAuth()); }
