import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useSavedPlaces } from '../context/SavedPlacesContext';

function getAuthMessage(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code.includes('email-already-in-use')) return 'Bu e-posta zaten kayıtlı.';
  if (code.includes('invalid-credential') || code.includes('wrong-password')) return 'E-posta veya şifre hatalı.';
  if (code.includes('invalid-email')) return 'Geçerli bir e-posta adresi yazmalısın.';
  if (code.includes('weak-password')) return 'Şifre en az 6 karakter olmalı.';
  if (code.includes('requires-recent-login')) return 'Güvenlik için çıkış yapıp tekrar giriş yaptıktan sonra şifreni değiştir.';
  return 'İşlem sırasında bir sorun oluştu. Bilgilerini kontrol edip tekrar dene.';
}

export default function ProfileScreen() {
  const { user, isConfigured, isLoading, register, login, signOut, updateName, changePassword } = useAuth();
  const { plannedPlaces } = useSavedPlaces();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profilePhotoUri, setProfilePhotoUri] = useState<string | null>(null);

  useEffect(() => { setName(user?.displayName ?? ''); }, [user?.displayName]);
  useEffect(() => {
    let isActive = true;
    setProfilePhotoUri(null);
    if (!user) return undefined;
    AsyncStorage.getItem(`kesif-rotasi:profile-photo:${user.uid}`).then((uri) => {
      if (isActive) setProfilePhotoUri(uri);
    }).catch(() => undefined);
    return () => { isActive = false; };
  }, [user?.uid]);

  async function handleSubmit() {
    setError('');
    setMessage('');
    if (!email.trim() || password.length < 6) { setError('E-posta ve en az 6 karakterlik şifre gerekli.'); return; }
    if (isRegisterMode && password !== passwordAgain) { setError('Şifreler eşleşmiyor.'); return; }
    setIsSubmitting(true);
    try {
      if (isRegisterMode) await register(email, password); else await login(email, password);
      setPassword('');
      setPasswordAgain('');
    } catch (submitError) { setError(getAuthMessage(submitError)); }
    finally { setIsSubmitting(false); }
  }

  async function handleNameSave() {
    setError('');
    setMessage('');
    if (name.trim().length < 2) { setError('Ad en az 2 karakter olmalı.'); return; }
    setIsSubmitting(true);
    try { await updateName(name); setMessage('Adın güncellendi.'); }
    catch (submitError) { setError(getAuthMessage(submitError)); }
    finally { setIsSubmitting(false); }
  }

  async function handlePasswordChange() {
    setError('');
    setMessage('');
    if (currentPassword.length < 6 || newPassword.length < 6) { setError('Mevcut ve yeni şifre en az 6 karakter olmalı.'); return; }
    if (currentPassword === newPassword) { setError('Yeni şifre mevcut şifreden farklı olmalı.'); return; }
    setIsSubmitting(true);
    try { await changePassword(currentPassword, newPassword); setCurrentPassword(''); setNewPassword(''); setMessage('Şifren güncellendi.'); }
    catch (submitError) { setError(getAuthMessage(submitError)); }
    finally { setIsSubmitting(false); }
  }

  async function chooseProfilePhoto(source: 'library' | 'camera') {
    const permission = source === 'library'
      ? await ImagePicker.requestMediaLibraryPermissionsAsync()
      : await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('İzin gerekli', source === 'library' ? 'Profil fotoğrafı için galeri izni vermelisin.' : 'Profil fotoğrafı için kamera izni vermelisin.');
      return;
    }
    const result = source === 'library'
      ? await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 })
      : await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    const uri = result.canceled ? null : result.assets[0]?.uri;
    if (!uri || !user) return;
    setProfilePhotoUri(uri);
    await AsyncStorage.setItem(`kesif-rotasi:profile-photo:${user.uid}`, uri);
  }

  if (!isConfigured) return <View style={styles.centeredScreen}><View style={styles.card}><Text style={styles.icon}>⚙️</Text><Text style={styles.title}>Firebase bağlantısı gerekli</Text><Text style={styles.description}>Kayıt, giriş ve bulut gezi planı için .env.local dosyasına Firebase proje bilgilerini eklemelisin.</Text><Text style={styles.hint}>Detaylı adımlar FIREBASE_SETUP.md dosyasında.</Text></View></View>;
  if (isLoading) return <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>;
  if (!user) return <KeyboardAvoidingView style={styles.centeredScreen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><View style={styles.formCard}><Text style={styles.title}>{isRegisterMode ? 'Hesap oluştur' : 'Giriş yap'}</Text><Text style={styles.description}>Gezi planını kaydetmek için hesabını kullan.</Text><TextInput value={email} onChangeText={setEmail} placeholder="E-posta" placeholderTextColor={COLORS.muted} keyboardType="email-address" autoCapitalize="none" style={styles.input} /><TextInput value={password} onChangeText={setPassword} placeholder="Şifre" placeholderTextColor={COLORS.muted} secureTextEntry style={styles.input} />{isRegisterMode ? <TextInput value={passwordAgain} onChangeText={setPasswordAgain} placeholder="Şifre tekrar" placeholderTextColor={COLORS.muted} secureTextEntry style={styles.input} /> : null}{error ? <Text style={styles.error}>{error}</Text> : null}<Pressable onPress={() => void handleSubmit()} disabled={isSubmitting} style={styles.primaryButton} accessibilityRole="button">{isSubmitting ? <ActivityIndicator color={COLORS.surface} /> : <Text style={styles.primaryButtonText}>{isRegisterMode ? 'Kayıt ol' : 'Giriş yap'}</Text>}</Pressable><Pressable onPress={() => { setIsRegisterMode((mode) => !mode); setError(''); }} style={styles.switchButton} accessibilityRole="button"><Text style={styles.switchText}>{isRegisterMode ? 'Zaten hesabım var' : 'Yeni hesap oluştur'}</Text></Pressable></View></KeyboardAvoidingView>;

  const visitedPlaces = plannedPlaces.filter((place) => place.completed);
  return <ScrollView style={styles.screen} contentContainerStyle={styles.profileContent} keyboardShouldPersistTaps="handled">
    <View style={styles.profileHeader}>{profilePhotoUri ? <Image source={{ uri: profilePhotoUri }} style={styles.avatarImage} accessibilityLabel="Profil fotoğrafı" /> : <View style={styles.avatar}><Text style={styles.avatarText}>{(user.displayName || user.email || '?').charAt(0).toUpperCase()}</Text></View>}<Text style={styles.title}>Profilim</Text><Text style={styles.description}>{user.email}</Text><View style={styles.photoActions}><Pressable onPress={() => void chooseProfilePhoto('library')} style={styles.photoButton} accessibilityRole="button"><Text style={styles.photoButtonText}>{profilePhotoUri ? 'Fotoğrafı değiştir' : 'Profil fotoğrafı ekle'}</Text></Pressable><Pressable onPress={() => void chooseProfilePhoto('camera')} style={styles.photoButton} accessibilityRole="button"><Text style={styles.photoButtonText}>Kamerayla çek</Text></Pressable></View></View>
    <View style={styles.section}><Text style={styles.sectionTitle}>Ad bilgisi</Text><TextInput value={name} onChangeText={setName} placeholder="Adın" placeholderTextColor={COLORS.muted} style={styles.input} autoCapitalize="words" /><Pressable onPress={() => void handleNameSave()} disabled={isSubmitting} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Adı güncelle</Text></Pressable></View>
    <View style={styles.section}><Text style={styles.sectionTitle}>Şifre değiştir</Text><TextInput value={currentPassword} onChangeText={setCurrentPassword} placeholder="Mevcut şifre" placeholderTextColor={COLORS.muted} secureTextEntry style={styles.input} /><TextInput value={newPassword} onChangeText={setNewPassword} placeholder="Yeni şifre" placeholderTextColor={COLORS.muted} secureTextEntry style={styles.input} /><Pressable onPress={() => void handlePasswordChange()} disabled={isSubmitting} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Şifreyi değiştir</Text></Pressable></View>
    {error ? <Text style={styles.error}>{error}</Text> : null}{message ? <Text style={styles.success}>{message}</Text> : null}
    <View style={styles.section}><Text style={styles.sectionTitle}>Gezilen yerler</Text><Text style={styles.sectionHint}>{visitedPlaces.length} yer tamamlandı</Text>{visitedPlaces.length === 0 ? <Text style={styles.emptyVisited}>Planından tamamladığın yerler burada görünecek.</Text> : visitedPlaces.map((place) => <View key={place.id} style={styles.visitedRow}><Text style={styles.check}>✓</Text><View style={styles.visitedCopy}><Text style={styles.visitedName}>{place.name}</Text><Text style={styles.visitedCity}>{place.cityName} · {place.category}</Text></View></View>)}</View>
    <Pressable onPress={() => void signOut()} style={styles.logoutButton} accessibilityRole="button"><Text style={styles.logoutText}>Çıkış yap</Text></Pressable>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  centeredScreen: { flex: 1, padding: 22, justifyContent: 'center', backgroundColor: COLORS.background },
  profileContent: { padding: 22, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  card: { alignItems: 'center', padding: 24, borderRadius: 22, backgroundColor: COLORS.surface },
  profileHeader: { alignItems: 'center', paddingVertical: 10 },
  avatar: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', borderRadius: 36, backgroundColor: COLORS.lavender },
  avatarText: { color: COLORS.primaryDark, fontSize: 30, fontWeight: '800' },
  avatarImage: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.lavender },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 },
  photoButton: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, backgroundColor: COLORS.lavender },
  photoButtonText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '700' },
  formCard: { padding: 22, borderRadius: 22, backgroundColor: COLORS.surface },
  section: { marginTop: 18, padding: 16, borderRadius: 20, backgroundColor: COLORS.surface },
  sectionTitle: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  sectionHint: { marginTop: 5, color: COLORS.muted, fontSize: FONT_SIZE.small },
  icon: { fontSize: 42 },
  title: { marginTop: 12, color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: '800', textAlign: 'center' },
  description: { marginTop: 8, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 22, textAlign: 'center' },
  hint: { marginTop: 14, color: COLORS.primaryDark, fontSize: FONT_SIZE.small, textAlign: 'center' },
  input: { marginTop: 12, paddingHorizontal: 14, paddingVertical: 13, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, color: COLORS.text, fontSize: FONT_SIZE.body, backgroundColor: COLORS.surface },
  error: { marginTop: 10, color: '#B64242', fontSize: FONT_SIZE.small, textAlign: 'center' },
  success: { marginTop: 10, color: '#3D7A58', fontSize: FONT_SIZE.small, textAlign: 'center' },
  primaryButton: { alignItems: 'center', minHeight: 48, justifyContent: 'center', marginTop: 16, borderRadius: 14, backgroundColor: COLORS.primary },
  primaryButtonText: { color: COLORS.surface, fontSize: FONT_SIZE.body, fontWeight: '800' },
  secondaryButton: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, marginTop: 12, borderRadius: 14, backgroundColor: COLORS.mint },
  secondaryButtonText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.body, fontWeight: '700' },
  switchButton: { alignSelf: 'center', marginTop: 16, padding: 6 },
  switchText: { color: COLORS.primary, fontSize: FONT_SIZE.small, fontWeight: '700' },
  emptyVisited: { marginTop: 13, color: COLORS.muted, fontSize: FONT_SIZE.small, lineHeight: 19 },
  visitedRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, padding: 10, borderRadius: 14, backgroundColor: COLORS.mint },
  check: { width: 26, height: 26, color: COLORS.surface, fontSize: 18, fontWeight: '800', lineHeight: 25, textAlign: 'center', borderRadius: 13, backgroundColor: COLORS.primary },
  visitedCopy: { flex: 1, marginLeft: 10 },
  visitedName: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '700' },
  visitedCity: { marginTop: 3, color: COLORS.muted, fontSize: FONT_SIZE.small },
  logoutButton: { alignItems: 'center', marginTop: 18, padding: 14 },
  logoutText: { color: '#9E4C42', fontSize: FONT_SIZE.body, fontWeight: '700' },
});
