import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, FONT_SIZE } from '../constants/theme';
import type { RootStackParamList } from '../navigation/types';
import type { Place } from '../types';
import { fetchCityPlaces, getDemoPlaces } from '../services/placesApi';

type Props = NativeStackScreenProps<RootStackParamList, 'Places'>;
type PlaceSection = { title: string; data: Place[] };
const CATEGORIES = ['Tümü', 'Tarih', 'Müze', 'Yemek', 'Doğa'];

export default function PlacesScreen({ navigation, route }: Props) {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [places, setPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isDemoData, setIsDemoData] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setHasError(false);
    setIsDemoData(false);
    setPlaces([]);
    fetchCityPlaces(route.params.latitude, route.params.longitude, route.params.cityName)
      .then((data) => {
        if (!isActive) return;
        if (data.length === 0) {
          setPlaces(getDemoPlaces(route.params.cityName));
          setIsDemoData(true);
        } else {
          setPlaces(data);
        }
      })
      .catch(() => {
        if (!isActive) return;
        setPlaces(getDemoPlaces(route.params.cityName));
        setIsDemoData(true);
        setHasError(true);
      })
      .finally(() => { if (isActive) setIsLoading(false); });
    return () => { isActive = false; };
  }, [route.params.cityName, route.params.latitude, route.params.longitude, retryCount]);

  const sections = useMemo<PlaceSection[]>(() => {
    const normalizedSearch = searchText.trim().toLocaleLowerCase('tr-TR');
    return CATEGORIES.slice(1)
      .filter((category) => selectedCategory === 'Tümü' || category === selectedCategory)
      .map((category) => ({
        title: category,
        data: places.filter((place) => {
          const matchesCategory = place.category === category;
          const matchesSearch = `${place.name} ${place.summary}`.toLocaleLowerCase('tr-TR').includes(normalizedSearch);
          return matchesCategory && matchesSearch;
        }),
      }))
      .filter((section) => section.data.length > 0);
  }, [places, searchText, selectedCategory]);
  const visibleCount = sections.reduce((total, section) => total + section.data.length, 0);

  return (
    <SectionList
      style={styles.screen}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(place) => place.id}
      keyboardShouldPersistTaps="handled"
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionHeading}>{section.title}<Text style={styles.sectionCount}>  ·  {section.data.length}</Text></Text>
      )}
      ListHeaderComponent={
        <View>
          <Text style={styles.intro}>{route.params.cityName} çevresinde keşfedebileceğin yerler</Text>
          <Text style={styles.coverageNote}>Önce OpenStreetMap il sınırı içindeki kayıtlar aranır; sınır bulunamazsa 25 km çevre yedeği kullanılır. Kaynakta olmayan yerler listelenmeyebilir.</Text>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Yer ara"
              placeholderTextColor={COLORS.muted}
              style={styles.searchInput}
              accessibilityLabel="Yer ara"
            />
          </View>
          <View style={styles.categories}>
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <Pressable key={category} onPress={() => setSelectedCategory(category)} style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}>
                  <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>{category}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.resultCount}>{isLoading ? 'Yerler yükleniyor…' : `${visibleCount} yer bulundu`}</Text>
          {isDemoData ? <Text style={styles.demoNotice}>Bağlantı beklenirken demo yerleri gösteriliyor.</Text> : null}
          {!isLoading && !isDemoData && places.length >= 1000 ? <Text style={styles.demoNotice}>İlk 1.000 kayıt gösteriliyor. Sonuçları daraltmak için kategori filtresi veya aramayı kullan.</Text> : null}
          {isLoading ? <View style={styles.statusBox}><ActivityIndicator color={COLORS.primary} /><Text style={styles.statusText}>Yakındaki yerler aranıyor…</Text></View> : null}
          {hasError ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Yerler şu an yüklenemedi</Text>
              <Text style={styles.emptyDescription}>Bağlantı yoğun olabilir. Biraz sonra tekrar deneyebilirsin.</Text>
              <Pressable onPress={() => setRetryCount((count) => count + 1)} style={styles.retryButton} accessibilityRole="button">
                <Text style={styles.retryText}>Yeniden dene</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => navigation.navigate('PlaceDetail', item)} style={styles.placeCard}>
          <View style={styles.placeIconBox}><Text style={styles.placeIcon}>{item.icon}</Text></View>
          <View style={styles.placeCopy}>
            <Text style={styles.placeCategory}>{item.category.toLocaleUpperCase('tr-TR')}</Text>
            <Text style={styles.placeName}>{item.name}</Text>
            <Text style={styles.placeSummary} numberOfLines={2}>{item.summary}</Text>
          </View>
          <Text style={styles.placeArrow}>›</Text>
        </Pressable>
      )}
      ListEmptyComponent={!isLoading && !hasError ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Sonuç bulunamadı</Text>
          <Text style={styles.emptyDescription}>Aramanı veya kategori seçimini değiştirebilirsin. Bu bölgedeki kayıtlı yer sayısı değişebilir.</Text>
        </View>
      ) : undefined}
      ListFooterComponent={
        <Pressable onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright').catch(() => undefined)} accessibilityRole="link" style={styles.attribution}>
          <Text style={styles.attributionText}>Yer verisi: © OpenStreetMap katkıda bulunanlar · ODbL</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 32 },
  intro: { marginBottom: 16, color: COLORS.muted, fontSize: FONT_SIZE.body },
  coverageNote: { marginTop: -8, marginBottom: 14, color: COLORS.muted, fontSize: 11, lineHeight: 16 },
  searchBox: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border, borderRadius: 15, backgroundColor: COLORS.surface },
  searchIcon: { marginRight: 8, color: COLORS.primary, fontSize: 26 },
  searchInput: { flex: 1, paddingVertical: 12, color: COLORS.text, fontSize: FONT_SIZE.body },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 },
  categoryChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.surface },
  categoryChipSelected: { backgroundColor: COLORS.primary },
  categoryText: { color: COLORS.muted, fontSize: FONT_SIZE.small, fontWeight: '600' },
  categoryTextSelected: { color: COLORS.surface },
  resultCount: { marginTop: 22, marginBottom: 10, color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  demoNotice: { marginBottom: 10, color: COLORS.primaryDark, fontSize: FONT_SIZE.small, lineHeight: 18 },
  sectionHeading: { marginTop: 9, marginBottom: 10, color: COLORS.primaryDark, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  sectionCount: { color: COLORS.muted, fontSize: FONT_SIZE.small, fontWeight: '500' },
  statusBox: { minHeight: 90, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  statusText: { color: COLORS.muted, fontSize: FONT_SIZE.body },
  placeCard: { minHeight: 92, flexDirection: 'row', alignItems: 'center', marginBottom: 10, padding: 13, borderRadius: 18, backgroundColor: COLORS.surface },
  placeIconBox: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: COLORS.mint },
  placeIcon: { fontSize: 28 },
  placeCopy: { flex: 1, marginLeft: 13 },
  placeCategory: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  placeName: { marginTop: 3, color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '800' },
  placeSummary: { marginTop: 3, color: COLORS.muted, fontSize: FONT_SIZE.small },
  placeArrow: { marginLeft: 8, color: COLORS.muted, fontSize: 25 },
  emptyBox: { alignItems: 'center', marginTop: 8, padding: 24, borderRadius: 18, backgroundColor: COLORS.surface },
  emptyTitle: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '700', textAlign: 'center' },
  emptyDescription: { marginTop: 6, color: COLORS.muted, fontSize: FONT_SIZE.small, lineHeight: 19, textAlign: 'center' },
  retryButton: { marginTop: 13, paddingHorizontal: 15, paddingVertical: 9, borderRadius: 14, backgroundColor: COLORS.mint },
  retryText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '700' },
  attribution: { alignSelf: 'center', marginTop: 18, paddingVertical: 8 },
  attributionText: { color: COLORS.primary, fontSize: 11, textDecorationLine: 'underline' },
});
