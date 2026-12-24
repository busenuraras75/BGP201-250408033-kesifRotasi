import { createUserWithEmailAndPassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential, signInWithEmailAndPassword, signOut, updatePassword, updateProfile, type User } from 'firebase/auth';
import { getFirebaseAuth } from '../config/firebase';

export type AuthUser = Pick<User, 'uid' | 'email' | 'displayName'>;

function toAuthUser(user: User | null): AuthUser | null {
  return user ? { uid: user.uid, email: user.email, displayName: user.displayName } : null;
}

export function subscribeToAuth(callback: (user: AuthUser | null) => void) { return onAuthStateChanged(getFirebaseAuth(), (user) => callback(toAuthUser(user))); }
export async function registerWithEmail(email: string, password: string) { return toAuthUser((await createUserWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)).user)!; }
export async function loginWithEmail(email: string, password: string) { return toAuthUser((await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)).user)!; }
export function logout() { return signOut(getFirebaseAuth()); }

export async function updateUserName(name: string) {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error('Oturum açılmamış.');
  await updateProfile(user, { displayName: name.trim() });
  return toAuthUser(user)!;
}

export async function changeUserPassword(currentPassword: string, newPassword: string) {
  const user = getFirebaseAuth().currentUser;
  if (!user?.email) throw new Error('Şifre değiştirmek için e-posta hesabı gerekli.');
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
  await updatePassword(user, newPassword);
}
