import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, FONT_SIZE } from '../constants/theme';
import type { RootStackParamList } from '../navigation/types';
import type { Place } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Places'>;

const CATEGORIES = ['Tümü', 'Tarih', 'Müze', 'Yemek', 'Doğa'];

const SAMPLE_PLACES: Place[] = [
  { id: 'istanbul-1', name: 'Ayasofya', cityName: 'İstanbul', category: 'Tarih', summary: 'Şehrin simge yapılarından biri', description: 'Tarihi mimarisi ve etkileyici kubbesiyle İstanbul’un en tanınan duraklarından biri.', icon: '🕌' },
  { id: 'istanbul-2', name: 'Topkapı Sarayı', cityName: 'İstanbul', category: 'Müze', summary: 'Osmanlı tarihine yolculuk', description: 'Saray avlularını, tarihî koleksiyonları ve Boğaz manzarasını keşfedebilirsin.', icon: '🏰' },
  { id: 'istanbul-3', name: 'Gülhane Parkı', cityName: 'İstanbul', category: 'Doğa', summary: 'Tarihin içinde yeşil bir mola', description: 'Sultanahmet çevresinde yürüyüş ve dinlenme için güzel bir şehir parkı.', icon: '🌳' },
  { id: 'istanbul-4', name: 'Kadıköy Çarşısı', cityName: 'İstanbul', category: 'Yemek', summary: 'Lezzet durakları ve renkli sokaklar', description: 'Yerel lezzetleri deneyebileceğin hareketli bir çarşı bölgesi.', icon: '🍽️' },
  { id: 'izmir-1', name: 'Saat Kulesi', cityName: 'İzmir', category: 'Tarih', summary: 'Konak Meydanı’nın simgesi', description: 'İzmir’in merkezinde, Konak Meydanı’nda bulunan tarihî saat kulesi.', icon: '🕰️' },
  { id: 'izmir-2', name: 'Kordon', cityName: 'İzmir', category: 'Doğa', summary: 'Sahil boyunca keyifli bir yürüyüş', description: 'Deniz kenarında yürüyüş yapıp gün batımını izleyebileceğin sahil yolu.', icon: '🌊' },
  { id: 'izmir-3', name: 'Kemeraltı Çarşısı', cityName: 'İzmir', category: 'Yemek', summary: 'Tarihî çarşı ve yerel tatlar', description: 'Dar sokakları, dükkânları ve yemek duraklarıyla ünlü tarihî çarşı.', icon: '🥙' },
  { id: 'mardin-1', name: 'Eski Mardin', cityName: 'Mardin', category: 'Tarih', summary: 'Taş evler ve dar sokaklar', description: 'Taş mimarisi ve Mezopotamya ovasına bakan sokaklarıyla tanınan eski şehir.', icon: '🏘️' },
  { id: 'mardin-2', name: 'Zinciriye Medresesi', cityName: 'Mardin', category: 'Müze', summary: 'Tarihî yapı ve şehir manzarası', description: 'Mardin’in tarihî dokusunu ve şehir manzarasını görebileceğin bir durak.', icon: '🕌' },
];

export default function PlacesScreen({ navigation, route }: Props) {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const cityPlaces = SAMPLE_PLACES.filter((place) => place.cityName === route.params.cityName);
  const visiblePlaces = cityPlaces.filter((place) => {
    const matchesCategory = selectedCategory === 'Tümü' || place.category === selectedCategory;
    const matchesSearch = `${place.name} ${place.summary}`.toLowerCase().includes(searchText.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={visiblePlaces}
      keyExtractor={(place) => place.id}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          <Text style={styles.intro}>Bu şehirde keşfedebileceğin yerler</Text>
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
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
                >
                  <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.resultCount}>{visiblePlaces.length} yer bulundu</Text>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => navigation.navigate('PlaceDetail', item)}
          style={styles.placeCard}
        >
          <View style={styles.placeIconBox}>
            <Text style={styles.placeIcon}>{item.icon}</Text>
          </View>
          <View style={styles.placeCopy}>
            <Text style={styles.placeCategory}>{item.category.toUpperCase()}</Text>
            <Text style={styles.placeName}>{item.name}</Text>
            <Text style={styles.placeSummary}>{item.summary}</Text>
          </View>
          <Text style={styles.placeArrow}>›</Text>
        </Pressable>
      )}
      ListEmptyComponent={
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Sonuç bulunamadı</Text>
          <Text style={styles.emptyDescription}>Aramanı veya kategori seçimini değiştirebilirsin.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 32 },
  intro: { marginBottom: 16, color: COLORS.muted, fontSize: FONT_SIZE.body },
  searchBox: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border, borderRadius: 15, backgroundColor: COLORS.surface },
  searchIcon: { marginRight: 8, color: COLORS.primary, fontSize: 26 },
  searchInput: { flex: 1, paddingVertical: 12, color: COLORS.text, fontSize: FONT_SIZE.body },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 },
  categoryChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.surface },
  categoryChipSelected: { backgroundColor: COLORS.primary },
  categoryText: { color: COLORS.muted, fontSize: FONT_SIZE.small, fontWeight: '600' },
  categoryTextSelected: { color: COLORS.surface },
  resultCount: { marginTop: 22, marginBottom: 10, color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  placeCard: { minHeight: 92, flexDirection: 'row', alignItems: 'center', marginBottom: 10, padding: 13, borderRadius: 18, backgroundColor: COLORS.surface },
  placeIconBox: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: COLORS.mint },
  placeIcon: { fontSize: 28 },
  placeCopy: { flex: 1, marginLeft: 13 },
  placeCategory: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  placeName: { marginTop: 3, color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '800' },
  placeSummary: { marginTop: 3, color: COLORS.muted, fontSize: FONT_SIZE.small },
  placeArrow: { marginLeft: 8, color: COLORS.muted, fontSize: 25 },
  emptyBox: { alignItems: 'center', padding: 24, borderRadius: 18, backgroundColor: COLORS.surface },
  emptyTitle: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '700' },
  emptyDescription: { marginTop: 6, color: COLORS.muted, fontSize: FONT_SIZE.small, textAlign: 'center' },
});
