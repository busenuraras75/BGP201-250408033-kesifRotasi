import { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { createSocialPost, subscribeToSocialFeed, type SocialPost } from '../services/socialFeed';

const COPY = {
  title: 'Ke\u015fif ak\u0131\u015f\u0131',
  subtitle: 'Gezdi\u011fin yerlerden foto\u011fraf ve k\u0131sa videolar payla\u015f.',
  loginTitle: 'Giri\u015f gerekli',
  loginMessage: 'Foto\u011fraf veya video payla\u015fmak i\u00e7in Profil sekmesinden giri\u015f yap.',
  permissionTitle: '\u0130zin gerekli',
  permissionMessage: 'Payla\u015f\u0131m se\u00e7mek i\u00e7in galeri eri\u015fim izni vermelisin.',
  uploadErrorTitle: 'Payla\u015f\u0131m yap\u0131lamad\u0131',
  uploadErrorMessage: 'Medya y\u00fcklenemedi. Ba\u011flant\u0131n\u0131 ve Firebase Storage ayarlar\u0131n\u0131 kontrol edip yeniden dene.',
  changeMedia: 'Medyay\u0131 de\u011fi\u015ftir',
  chooseMedia: '+ Foto\u011fraf veya video ekle',
  captionPlaceholder: 'Bu ke\u015ffi anlat...',
  share: 'Payla\u015f',
  selectHint: 'Payla\u015fmak i\u00e7in galerinden bir foto\u011fraf veya video se\u00e7.',
  signInHint: 'Ak\u0131\u015f\u0131 g\u00f6rebilirsin. Payla\u015f\u0131m yapmak i\u00e7in Profil sekmesinden giri\u015f yap.',
  feedError: 'Ak\u0131\u015f y\u00fcklenemedi. Firebase Firestore ve Storage ayarlar\u0131n\u0131 kontrol et.',
  emptyTitle: 'Hen\u00fcz payla\u015f\u0131m yok',
  emptyHint: '\u0130lk ke\u015fif foto\u011fraf\u0131n\u0131 veya videonu payla\u015f.',
} as const;

function getPublishErrorMessage(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  const message = error instanceof Error ? error.message : '';

  if (code === 'storage/unauthorized') return 'Firebase Storage y\u00fcklemeye izin vermedi. Storage Rules ayarlar\u0131n\u0131 kontrol et.';
  if (code === 'storage/unauthenticated') return 'Oturumun sona ermi\u015f. Profil sekmesinden tekrar giri\u015f yap.';
  if (code === 'storage/bucket-not-found') return 'Firebase Storage bucket bulunamad\u0131. Bucket ayar\u0131n\u0131 kontrol et.';
  if (code === 'storage/quota-exceeded') return 'Firebase Storage kotas\u0131 dolu. Firebase Console\u2019daki plan ve kotay\u0131 kontrol et.';
  if (code === 'permission-denied') return 'Medya y\u00fcklendi ama Firestore payla\u015f\u0131ma izin vermedi. Firestore Rules ayarlar\u0131n\u0131 kontrol et.';
  if (message.includes('100 MB')) return 'Se\u00e7ti\u011fin medya 100 MB\u2019tan k\u00fc\u00e7\u00fck olmal\u0131.';
  if (code) return `Payla\u015f\u0131m tamamlanamad\u0131 (${code}). Firebase ayarlar\u0131n\u0131 kontrol et.`;
  return COPY.uploadErrorMessage;
}

function FeedVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (instance) => { instance.loop = false; });
  return <VideoView player={player} style={styles.media} contentFit="cover" nativeControls />;
}

export default function FeedScreen() {
  const { user, isConfigured } = useAuth();
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(isConfigured);
  const [error, setError] = useState(false);
  const [asset, setAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [caption, setCaption] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isConfigured) return undefined;
    return subscribeToSocialFeed(
      (items) => { setPosts(items); setLoading(false); setError(false); },
      () => { setLoading(false); setError(true); },
    );
  }, [isConfigured]);

  async function chooseMedia() {
    if (!user) { Alert.alert(COPY.loginTitle, COPY.loginMessage); return; }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert(COPY.permissionTitle, COPY.permissionMessage); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images', 'videos'], quality: 0.8, videoMaxDuration: 60 });
    if (!result.canceled) setAsset(result.assets[0] ?? null);
  }

  async function publish() {
    if (!user || !asset) return;
    setSubmitting(true);
    try {
      const mediaType = asset.type === 'video' ? 'video' : 'image';
      await createSocialPost({ uri: asset.uri, mimeType: asset.mimeType ?? '', mediaType, caption, userId: user.uid, authorName: user.displayName?.trim() || user.email?.split('@')[0] || 'Gezgin' });
      setAsset(null);
      setCaption('');
    } catch (error) {
      Alert.alert(COPY.uploadErrorTitle, getPublishErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return <FlatList
    style={styles.screen}
    contentContainerStyle={styles.content}
    data={posts}
    keyExtractor={(item) => item.id}
    ListHeaderComponent={<View>
      <Text style={styles.title}>{COPY.title}</Text>
      <Text style={styles.subtitle}>{COPY.subtitle}</Text>
      {user ? <View style={styles.composer}>
        <Pressable onPress={() => void chooseMedia()} style={styles.chooseButton} accessibilityRole="button">
          <Text style={styles.chooseText}>{asset ? COPY.changeMedia : COPY.chooseMedia}</Text>
        </Pressable>
        {asset ? <View style={styles.previewWrap}>
          {asset.type === 'video' ? <FeedVideo uri={asset.uri} /> : <Image source={{ uri: asset.uri }} style={styles.media} />}
          <TextInput value={caption} onChangeText={setCaption} placeholder={COPY.captionPlaceholder} placeholderTextColor={COLORS.muted} style={styles.captionInput} maxLength={240} />
          <Pressable onPress={() => void publish()} disabled={submitting} style={[styles.publishButton, submitting && styles.disabled]} accessibilityRole="button">
            {submitting ? <ActivityIndicator color={COLORS.surface} /> : <Text style={styles.publishText}>{COPY.share}</Text>}
          </Pressable>
        </View> : <Text style={styles.helper}>{COPY.selectHint}</Text>}
      </View> : <View style={styles.loginHint}><Text style={styles.helper}>{COPY.signInHint}</Text></View>}
      {loading ? <ActivityIndicator color={COLORS.primary} style={styles.loader} /> : undefined}
      {error ? <Text style={styles.empty}>{COPY.feedError}</Text> : undefined}
    </View>}
    renderItem={({ item }) => <View style={styles.post}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{item.authorName.charAt(0).toLocaleUpperCase('tr-TR')}</Text></View>
        <Text style={styles.author}>{item.authorName}</Text>
      </View>
      {item.mediaType === 'video' ? <FeedVideo uri={item.mediaUrl} /> : <Image source={{ uri: item.mediaUrl }} style={styles.media} resizeMode="cover" />}
      {item.caption ? <Text style={styles.postCaption}>{item.caption}</Text> : undefined}
    </View>}
    ListEmptyComponent={!loading && !error ? <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>{COPY.emptyTitle}</Text>
      <Text style={styles.helper}>{COPY.emptyHint}</Text>
    </View> : undefined}
    showsVerticalScrollIndicator={false}
  />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background }, content: { padding: 18, paddingBottom: 28 },
  title: { marginTop: 7, color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: '800' }, subtitle: { marginTop: 5, marginBottom: 16, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 21 },
  composer: { padding: 14, borderRadius: 20, backgroundColor: COLORS.surface }, chooseButton: { minHeight: 45, justifyContent: 'center', alignItems: 'center', borderRadius: 13, backgroundColor: COLORS.mint }, chooseText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.body, fontWeight: '700' },
  helper: { marginTop: 9, color: COLORS.muted, fontSize: FONT_SIZE.small, lineHeight: 18 }, previewWrap: { marginTop: 12 }, media: { width: '100%', height: 300, backgroundColor: '#211B27' }, captionInput: { minHeight: 46, marginTop: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, color: COLORS.text }, publishButton: { minHeight: 46, justifyContent: 'center', alignItems: 'center', marginTop: 9, borderRadius: 13, backgroundColor: COLORS.primary }, publishText: { color: COLORS.surface, fontWeight: '800' }, disabled: { opacity: 0.7 },
  loginHint: { padding: 14, borderRadius: 18, backgroundColor: COLORS.surface }, loader: { marginVertical: 22 }, post: { overflow: 'hidden', marginTop: 14, borderRadius: 20, backgroundColor: COLORS.surface }, postHeader: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 }, avatar: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: COLORS.lavender }, avatarText: { color: COLORS.primaryDark, fontWeight: '800' }, author: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '700' }, postCaption: { paddingHorizontal: 14, paddingVertical: 12, color: COLORS.text, fontSize: FONT_SIZE.body, lineHeight: 21 },
  empty: { marginTop: 18, color: '#9E4C42', fontSize: FONT_SIZE.small, textAlign: 'center' }, emptyCard: { alignItems: 'center', marginTop: 16, padding: 22, borderRadius: 20, backgroundColor: COLORS.surface }, emptyTitle: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
});
