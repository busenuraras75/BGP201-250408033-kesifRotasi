import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

function getAuthMessage(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code.includes('email-already-in-use')) return 'Bu e-posta zaten kayıtlı.';
  if (code.includes('invalid-credential') || code.includes('wrong-password')) return 'E-posta veya şifre hatalı.';
  if (code.includes('invalid-email')) return 'Geçerli bir e-posta adresi yazmalısın.';
  if (code.includes('weak-password')) return 'Şifre en az 6 karakter olmalı.';
  return 'İşlem sırasında bir sorun oluştu. Bilgilerini kontrol edip tekrar dene.';
}

export default function ProfileScreen() {
  const { user, isConfigured, isLoading, register, login, signOut } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setError('');
    if (!email.trim() || password.length < 6) { setError('E-posta ve en az 6 karakterlik şifre gerekli.'); return; }
    if (isRegisterMode && password !== passwordAgain) { setError('Şifreler eşleşmiyor.'); return; }
    setIsSubmitting(true);
    try {
      if (isRegisterMode) await register(email, password); else await login(email, password);
      setPassword('');
      setPasswordAgain('');
    } catch (submitError) {
      setError(getAuthMessage(submitError));
    } finally { setIsSubmitting(false); }
  }

  if (!isConfigured) return <View style={styles.screen}><View style={styles.card}><Text style={styles.icon}>⚙️</Text><Text style={styles.title}>Firebase bağlantısı gerekli</Text><Text style={styles.description}>Kayıt, giriş ve bulut gezi planı için .env.local dosyasına Firebase proje bilgilerini eklemelisin.</Text><Text style={styles.hint}>Detaylı adımlar FIREBASE_SETUP.md dosyasında.</Text></View></View>;
  if (isLoading) return <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>;
  if (user) return <View style={styles.screen}><View style={styles.card}><Text style={styles.icon}>👤</Text><Text style={styles.title}>Hesabım</Text><Text style={styles.description}>{user.email}</Text><Text style={styles.hint}>Gezi planın bu hesapla Firestore’a kaydediliyor.</Text><Pressable onPress={() => void signOut()} style={styles.secondaryButton} accessibilityRole="button"><Text style={styles.secondaryButtonText}>Çıkış yap</Text></Pressable></View></View>;

  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><View style={styles.formCard}><Text style={styles.title}>{isRegisterMode ? 'Hesap oluştur' : 'Giriş yap'}</Text><Text style={styles.description}>Gezi planını kaydetmek için hesabını kullan.</Text><TextInput value={email} onChangeText={setEmail} placeholder="E-posta" placeholderTextColor={COLORS.muted} keyboardType="email-address" autoCapitalize="none" style={styles.input} /><TextInput value={password} onChangeText={setPassword} placeholder="Şifre" placeholderTextColor={COLORS.muted} secureTextEntry style={styles.input} />{isRegisterMode ? <TextInput value={passwordAgain} onChangeText={setPasswordAgain} placeholder="Şifre tekrar" placeholderTextColor={COLORS.muted} secureTextEntry style={styles.input} /> : null}{error ? <Text style={styles.error}>{error}</Text> : null}<Pressable onPress={() => void handleSubmit()} disabled={isSubmitting} style={styles.primaryButton} accessibilityRole="button">{isSubmitting ? <ActivityIndicator color={COLORS.surface} /> : <Text style={styles.primaryButtonText}>{isRegisterMode ? 'Kayıt ol' : 'Giriş yap'}</Text>}</Pressable><Pressable onPress={() => { setIsRegisterMode((mode) => !mode); setError(''); }} style={styles.switchButton} accessibilityRole="button"><Text style={styles.switchText}>{isRegisterMode ? 'Zaten hesabım var' : 'Yeni hesap oluştur'}</Text></Pressable></View></KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 22, justifyContent: 'center', backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  card: { alignItems: 'center', padding: 24, borderRadius: 22, backgroundColor: COLORS.surface },
  formCard: { padding: 22, borderRadius: 22, backgroundColor: COLORS.surface },
  icon: { fontSize: 42 },
  title: { marginTop: 12, color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: '800', textAlign: 'center' },
  description: { marginTop: 8, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 22, textAlign: 'center' },
  hint: { marginTop: 14, color: COLORS.primaryDark, fontSize: FONT_SIZE.small, textAlign: 'center' },
  input: { marginTop: 14, paddingHorizontal: 14, paddingVertical: 13, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, color: COLORS.text, fontSize: FONT_SIZE.body },
  error: { marginTop: 10, color: '#B64242', fontSize: FONT_SIZE.small },
  primaryButton: { alignItems: 'center', minHeight: 48, justifyContent: 'center', marginTop: 16, borderRadius: 14, backgroundColor: COLORS.primary },
  primaryButtonText: { color: COLORS.surface, fontSize: FONT_SIZE.body, fontWeight: '800' },
  secondaryButton: { paddingHorizontal: 20, paddingVertical: 12, marginTop: 20, borderRadius: 14, backgroundColor: COLORS.mint },
  secondaryButtonText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.body, fontWeight: '700' },
  switchButton: { alignSelf: 'center', marginTop: 16, padding: 6 },
  switchText: { color: COLORS.primary, fontSize: FONT_SIZE.small, fontWeight: '700' },
});
