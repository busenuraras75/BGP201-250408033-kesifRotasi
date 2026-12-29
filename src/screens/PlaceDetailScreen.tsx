import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, FONT_SIZE } from '../constants/theme';
import type { RootStackParamList } from '../navigation/types';
import { useSavedPlaces } from '../context/SavedPlacesContext';

type Props = NativeStackScreenProps<RootStackParamList, 'PlaceDetail'>;

export default function PlaceDetailScreen({ route }: Props) {
  const place = route.params;
  const { isFavorite, toggleFavorite, placePhotos, savePlacePhoto } = useSavedPlaces();
  const favorite = isFavorite(place.id);
  const photoUri = placePhotos[place.id];

  async function openDirections() {
    const destination = place.location
      ? `${place.location.latitude},${place.location.longitude}`
      : `${place.name}, ${place.cityName}`;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Harita açılamadı', 'Yol tarifi için cihazında bir harita uygulaması veya tarayıcı bulunamadı.');
    }
  }

  async function addPhoto(source: 'library' | 'camera') {
    const permission = source === 'library'
      ? await ImagePicker.requestMediaLibraryPermissionsAsync()
      : await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('İzin gerekli', source === 'library' ? 'Fotoğraf galerisine erişim izni vermelisin.' : 'Kamera izni vermelisin.');
      return;
    }
    const result = source === 'library'
      ? await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.8 })
      : await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.8 });
    if (!result.canceled && result.assets[0]) savePlacePhoto(place.id, result.assets[0].uri);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.illustration}>
        <Text style={styles.illustrationIcon}>{place.icon}</Text>
      </View>
      <Text style={styles.category}>{place.category.toUpperCase()}</Text>
      <Text style={styles.title}>{place.name}</Text>
      <Text style={styles.city}>{place.cityName}</Text>
      <Pressable
        onPress={() => void openDirections()}
        style={styles.mapButton}
        accessibilityRole="link"
        accessibilityLabel={`${place.name} için yol tarifi al`}
      >
        <Text style={styles.mapButtonText}>Yol tarifi al ↗</Text>
      </Pressable>
      <Pressable onPress={() => toggleFavorite(place)} style={[styles.favoriteButton, favorite && styles.favoriteButtonActive]} accessibilityRole="button" accessibilityState={{ selected: favorite }}>
        <Text style={[styles.favoriteText, favorite && styles.favoriteTextActive]}>{favorite ? '♥ Favorilerden çıkar' : '♡ Favorilere ekle'}</Text>
      </Pressable>
      {photoUri ? <Image source={{ uri: photoUri }} style={styles.photo} accessibilityLabel={`${place.name} ziyaret fotoğrafı`} /> : null}
      <View style={styles.photoActions}>
        <Pressable onPress={() => void addPhoto('library')} style={styles.photoButton} accessibilityRole="button">
          <Text style={styles.photoButtonText}>{photoUri ? 'Galeriden değiştir' : 'Galeriden fotoğraf seç'}</Text>
        </Pressable>
        <Pressable onPress={() => void addPhoto('camera')} style={styles.photoButton} accessibilityRole="button">
          <Text style={styles.photoButtonText}>Kamerayla çek</Text>
        </Pressable>
      </View>
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Bu yer hakkında</Text>
        <Text style={styles.description}>{place.description}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, paddingBottom: 36 },
  illustration: { height: 205, alignItems: 'center', justifyContent: 'center', borderRadius: 28, backgroundColor: COLORS.mint },
  illustrationIcon: { fontSize: 86 },
  category: { marginTop: 22, color: COLORS.primary, fontSize: FONT_SIZE.small, fontWeight: '800', letterSpacing: 1.4 },
  title: { marginTop: 6, color: COLORS.text, fontSize: FONT_SIZE.display, fontWeight: '800' },
  city: { marginTop: 5, color: COLORS.muted, fontSize: FONT_SIZE.body },
  mapButton: { alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 13, backgroundColor: COLORS.mint },
  mapButtonText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '800' },
  favoriteButton: { alignSelf: 'flex-start', marginTop: 16, paddingHorizontal: 15, paddingVertical: 11, borderRadius: 15, backgroundColor: COLORS.surface },
  favoriteButtonActive: { backgroundColor: COLORS.peach },
  favoriteText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '800' },
  favoriteTextActive: { color: '#9E4C42' },
  photo: { width: '100%', height: 210, marginTop: 16, borderRadius: 20, backgroundColor: COLORS.mint },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  photoButton: { alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 15, paddingVertical: 11, borderRadius: 15, backgroundColor: COLORS.lavender },
  photoButtonText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '800' },
  infoCard: { marginTop: 22, padding: 18, borderRadius: 20, backgroundColor: COLORS.surface },
  infoTitle: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  description: { marginTop: 9, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 23 },
});
