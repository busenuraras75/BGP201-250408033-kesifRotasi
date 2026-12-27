import { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { createSocialPost, subscribeToSocialFeed, type SocialPost } from '../services/socialFeed';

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
    return subscribeToSocialFeed((items) => { setPosts(items); setLoading(false); setError(false); }, () => { setLoading(false); setError(true); });
  }, [isConfigured]);

  async function chooseMedia() {
    if (!user) { Alert.alert('GiriÅŸ gerekli', 'FotoÄŸraf veya video paylaÅŸmak iÃ§in Profil sekmesinden giriÅŸ yap.'); return; }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert('Ä°zin gerekli', 'PaylaÅŸÄ±m seÃ§mek iÃ§in galeri izni vermelisin.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images', 'videos'], quality: 0.8, videoMaxDuration: 60 });
    if (!result.canceled) setAsset(result.assets[0] ?? null);
  }

  async function publish() {
    if (!user || !asset) return;
    setSubmitting(true);
    try {
      const mediaType = asset.type === 'video' ? 'video' : 'image';
      await createSocialPost({ uri: asset.uri, mimeType: asset.mimeType ?? '', mediaType, caption, userId: user.uid, authorName: user.displayName?.trim() || user.email?.split('@')[0] || 'Gezgin' });
      setAsset(null); setCaption('');
    } catch {
      Alert.alert('PaylaÅŸÄ±m yapÄ±lamadÄ±', 'Medya yÃ¼klenemedi. Firebase Storage ayarlarÄ±nÄ± ve baÄŸlantÄ±nÄ± kontrol edip tekrar dene.');
    } finally { setSubmitting(false); }
  }

  return <FlatList
    style={styles.screen}
    contentContainerStyle={styles.content}
    data={posts}
    keyExtractor={(item) => item.id}
    ListHeaderComponent={<View>
      <Text style={styles.title}>Gezginlerin paylaÅŸÄ±mlarÄ±</Text>
      <Text style={styles.subtitle}>KeÅŸfettiÄŸin yerlerden fotoÄŸraf ve kÄ±sa videolar paylaÅŸ.</Text>
      {user ? <View style={styles.composer}>
        <Pressable onPress={() => void chooseMedia()} style={styles.chooseButton} accessibilityRole="button"><Text style={styles.chooseText}>{asset ? 'MedyayÄ± deÄŸiÅŸtir' : 'ï¼‹ FotoÄŸraf veya video seÃ§'}</Text></Pressable>
        {asset ? <View style={styles.previewWrap}>{asset.type === 'video' ? <FeedVideo uri={asset.uri} /> : <Image source={{ uri: asset.uri }} style={styles.media} />}
          <TextInput value={caption} onChangeText={setCaption} placeholder="Bu keÅŸfi anlat..." placeholderTextColor={COLORS.muted} style={styles.captionInput} maxLength={240} />
          <Pressable onPress={() => void publish()} disabled={submitting} style={[styles.publishButton, submitting && styles.disabled]} accessibilityRole="button">{submitting ? <ActivityIndicator color={COLORS.surface} /> : <Text style={styles.publishText}>AkÄ±ÅŸta paylaÅŸ</Text>}</Pressable>
        </View> : <Text style={styles.helper}>PaylaÅŸÄ±m oluÅŸturmak iÃ§in galerinden bir fotoÄŸraf ya da video seÃ§.</Text>}
      </View> : <View style={styles.loginHint}><Text style={styles.helper}>AkÄ±ÅŸÄ± gÃ¶rebilirsin. PaylaÅŸÄ±m yapmak iÃ§in Profil sekmesinden giriÅŸ yap.</Text></View>}
      {loading ? <ActivityIndicator color={COLORS.primary} style={styles.loader} /> : undefined}
      {error ? <Text style={styles.empty}>AkÄ±ÅŸ yÃ¼klenemedi. Firebase Firestore ve Storage ayarlarÄ±nÄ± kontrol et.</Text> : undefined}
    </View>}
    renderItem={({ item }) => <View style={styles.post}>
      <View style={styles.postHeader}><View style={styles.avatar}><Text style={styles.avatarText}>{item.authorName.charAt(0).toLocaleUpperCase('tr-TR')}</Text></View><Text style={styles.author}>{item.authorName}</Text></View>
      {item.mediaType === 'video' ? <FeedVideo uri={item.mediaUrl} /> : <Image source={{ uri: item.mediaUrl }} style={styles.media} resizeMode="cover" />}
      {item.caption ? <Text style={styles.postCaption}>{item.caption}</Text> : undefined}
    </View>}
    ListEmptyComponent={!loading && !error ? <View style={styles.emptyCard}><Text style={styles.emptyTitle}>AkÄ±ÅŸ henÃ¼z boÅŸ</Text><Text style={styles.helper}>Ä°lk keÅŸif fotoÄŸrafÄ±nÄ± veya videosunu sen paylaÅŸ.</Text></View> : undefined}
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
