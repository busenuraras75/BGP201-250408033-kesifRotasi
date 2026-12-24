import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { isFirebaseConfigured } from '../config/firebase';
import { changeUserPassword, loginWithEmail, logout, registerWithEmail, subscribeToAuth, updateUserName, type AuthUser } from '../services/auth';

type AuthContextValue = { user: AuthUser | null; isLoading: boolean; isConfigured: boolean; register: (email: string, password: string) => Promise<void>; login: (email: string, password: string) => Promise<void>; signOut: () => Promise<void>; updateName: (name: string) => Promise<void>; changePassword: (currentPassword: string, newPassword: string) => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(isFirebaseConfigured);
  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    return subscribeToAuth((nextUser) => { setUser(nextUser); setIsLoading(false); });
  }, []);
  async function register(email: string, password: string) { await registerWithEmail(email, password); }
  async function login(email: string, password: string) { await loginWithEmail(email, password); }
  async function signOut() { await logout(); }
  async function updateName(name: string) { setUser(await updateUserName(name)); }
  async function changePassword(currentPassword: string, newPassword: string) { await changeUserPassword(currentPassword, newPassword); }
  return <AuthContext.Provider value={{ user, isLoading, isConfigured: isFirebaseConfigured, register, login, signOut, updateName, changePassword }}>{children}</AuthContext.Provider>;
}

export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth, AuthProvider içinde kullanılmalı.'); return context; }
