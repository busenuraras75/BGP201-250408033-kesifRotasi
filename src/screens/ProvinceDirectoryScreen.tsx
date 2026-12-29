import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { TURKISH_PROVINCES } from '../constants/provinces';
import type { RootStackParamList } from '../navigation/types';
import { searchCities } from '../services/citySearch';

type Props = NativeStackScreenProps<RootStackParamList, 'ProvinceDirectory'>;

function normalizeName(value: string) {
  return value.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
}

export default function ProvinceDirectoryScreen({ navigation }: Props) {
  const [searchText, setSearchText] = useState('');
  const [loadingProvince, setLoadingProvince] = useState<string | null>(null);
  const [error, setError] = useState('');
  const provinces = useMemo(() => {
    const normalizedSearch = normalizeName(searchText.trim());
    return TURKISH_PROVINCES.filter((province) => normalizeName(province).includes(normalizedSearch));
  }, [searchText]);

  async function openProvince(province: string) {
    setError('');
    setLoadingProvince(province);
    try {
      const cities = await searchCities(province);
      const city = cities.find((item) => normalizeName(item.name) === normalizeName(province));
      if (!city) throw new Error('Bu ilin koordinatı şehir servisinden alınamadı. Biraz sonra tekrar dene.');
      navigation.navigate('Places', {
        cityName: province,
        latitude: city.latitude,
        longitude: city.longitude,
      });
    } catch {
      setError(`${province} için konum bulunamadı. İnternet bağlantını kontrol edip yeniden dene.`);
    } finally {
      setLoadingProvince(null);
    }
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={provinces}
        keyExtractor={(province) => province}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <Text style={styles.intro}>Türkiye&apos;nin 81 ilinden birini seç; çevresindeki kültür, tarih, doğa ve yeme içme noktalarını keşfet.</Text>
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder="İl ara"
              placeholderTextColor={COLORS.muted}
              style={styles.searchInput}
              accessibilityLabel="İl ara"
            />
            <Text style={styles.count}>{provinces.length} il</Text>
            {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : null}
          </View>
        }
        renderItem={({ item }) => {
          const isLoading = loadingProvince === item;
          return (
            <Pressable
              onPress={() => void openProvince(item)}
              disabled={loadingProvince !== null}
              accessibilityRole="button"
              accessibilityLabel={`${item} ilini keşfet`}
              style={[styles.provinceCard, loadingProvince !== null && styles.disabledCard]}
            >
              {isLoading ? <ActivityIndicator color={COLORS.primary} /> : <Text style={styles.provinceIcon}>⌖</Text>}
              <Text style={styles.provinceName}>{item}</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>Bu aramayla eşleşen il bulunamadı.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 32 },
  intro: { marginBottom: 15, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 22 },
  searchInput: { minHeight: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border, borderRadius: 15, color: COLORS.text, fontSize: FONT_SIZE.body, backgroundColor: COLORS.surface },
  count: { marginTop: 14, marginBottom: 10, color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '700' },
  row: { gap: 10, marginBottom: 10 },
  provinceCard: { flex: 1, minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, borderRadius: 15, backgroundColor: COLORS.surface },
  disabledCard: { opacity: 0.55 },
  provinceIcon: { color: COLORS.primary, fontSize: 22 },
  provinceName: { flexShrink: 1, color: COLORS.text, fontSize: FONT_SIZE.small, fontWeight: '700' },
  error: { marginBottom: 12, color: '#B64242', fontSize: FONT_SIZE.small, lineHeight: 19 },
  empty: { padding: 20, color: COLORS.muted, fontSize: FONT_SIZE.body, textAlign: 'center' },
});
