import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TabAndStackScreenProps } from '../navigation/types';
import { COLORS, FONT_SIZE } from '../constants/theme';
import WeatherCard from '../components/WeatherCard';
import { searchCities, type City } from '../services/citySearch';

type Props = TabAndStackScreenProps<'Explore'>;

const FEATURED_CITIES: City[] = [
  { id: 745044, name: 'İstanbul', country: 'Türkiye', countryCode: 'TR', latitude: 41.0082, longitude: 28.9784 },
  { id: 311046, name: 'İzmir', country: 'Türkiye', countryCode: 'TR', latitude: 38.4237, longitude: 27.1428 },
  { id: 304183, name: 'Mardin', country: 'Türkiye', countryCode: 'TR', latitude: 37.3212, longitude: 40.7245 },
];

const CITY_COLORS = [COLORS.mint, COLORS.peach, COLORS.lavender];
const CITY_ICONS = ['🏛️', '🌊', '🏘️'];

export default function HomeScreen({ navigation }: Props) {
  const [selectedCity, setSelectedCity] = useState<City>(FEATURED_CITIES[0]!);
  const [citySearch, setCitySearch] = useState('');
  const [visibleCities, setVisibleCities] = useState<City[]>(FEATURED_CITIES);
  const [isSearchingCities, setIsSearchingCities] = useState(false);
  const [citySearchError, setCitySearchError] = useState(false);

  useEffect(() => {
    const term = citySearch.trim();
    let isActive = true;
    if (term.length < 2) {
      setVisibleCities(FEATURED_CITIES);
      setIsSearchingCities(false);
      setCitySearchError(false);
      return () => { isActive = false; };
    }

    setVisibleCities([]);
    setIsSearchingCities(true);
    setCitySearchError(false);
    const timer = setTimeout(() => {
      searchCities(term)
        .then((cities) => { if (isActive) setVisibleCities(cities); })
        .catch(() => { if (isActive) setCitySearchError(true); })
        .finally(() => { if (isActive) setIsSearchingCities(false); });
    }, 400);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [citySearch]);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>↗</Text></View>
          <View style={styles.brandCopy}>
            <Text style={styles.brand}>KEŞİF ROTASI</Text>
            <Text style={styles.brandCaption}>Şehir şehir, kendi ritminde</Text>
          </View>
          <View style={styles.headerCounter}><Text style={styles.headerCounterText}>01</Text></View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTopline}>
            <Text style={styles.heroEyebrow}>YOLCULUK DEFTERİ</Text>
            <Text style={styles.heroIndex}>01 / 03</Text>
          </View>
          <Text style={styles.heroTitle}>Yolun bu kez{`\n`}nereye düşüyor?</Text>
          <Text style={styles.heroDescription}>
            Yerel tatlar, sakin sokaklar ve aklında kalacak küçük duraklar.
          </Text>
          <View style={styles.routeArt} accessibilityElementsHidden>
            <View style={styles.routeStopTop} />
            <View style={styles.routeLine} />
            <View style={styles.routeStopBottom}>
              <Text style={styles.routeArrow}>↗</Text>
            </View>
          </View>
          <View style={styles.heroStamp}><Text style={styles.heroStampText}>ROTA{`\n`}ÇİZ</Text></View>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={citySearch}
            onChangeText={setCitySearch}
            placeholder="Şehir veya ilçe ara"
            placeholderTextColor={COLORS.muted}
            style={styles.searchInput}
            accessibilityLabel="Şehir ara"
          />
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Bir şehir seç</Text>
            <Text style={styles.sectionSubtitle}>Önce nereye gideceğine karar ver</Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Places', {
              cityName: selectedCity.name,
              latitude: selectedCity.latitude,
              longitude: selectedCity.longitude,
            })}
            accessibilityRole="button"
          >
            <Text style={styles.sectionLink}>Yerleri gör ↗</Text>
          </Pressable>
        </View>

        <Pressable onPress={() => navigation.navigate('ProvinceDirectory')} accessibilityRole="button" style={styles.directoryButton}>
          <Text style={styles.directoryIcon}>⌖</Text>
          <View style={styles.directoryCopy}>
            <Text style={styles.directoryTitle}>81 ilin tamamını keşfet</Text>
            <Text style={styles.directoryDescription}>Şehir rehberini aç · il seçerek çevresindeki yerleri bul</Text>
          </View>
          <Text style={styles.directoryArrow}>›</Text>
        </Pressable>

        {isSearchingCities ? (
          <View style={styles.searchStatus}><ActivityIndicator color={COLORS.primary} /><Text style={styles.searchStatusText}>Şehir aranıyor…</Text></View>
        ) : visibleCities.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityList}>
            {visibleCities.map((city, index) => {
              const isSelected = selectedCity.id === city.id;
              return (
                <Pressable
                  key={`${city.id}-${city.latitude}-${city.longitude}-${index}`}
                  onPress={() => setSelectedCity(city)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={[
                    styles.cityCard,
                    {
                      backgroundColor: CITY_COLORS[index % CITY_COLORS.length]!,
                      borderColor: isSelected ? COLORS.primary : 'transparent',
                      borderWidth: isSelected ? 1.5 : 0,
                    },
                  ]}
                >
                  <View style={styles.cityCardTop}>
                    <Text style={styles.cityNumber}>0{index + 1}</Text>
                    <View style={styles.cityIconCircle}><Text style={styles.cityIcon}>{CITY_ICONS[index % CITY_ICONS.length]!}</Text></View>
                  </View>
                  <View>
                    <Text style={styles.cityName}>{city.name}</Text>
                    <Text style={styles.cityDescription}>{[city.admin1, city.country].filter(Boolean).join(' · ')}</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : (
          <Text style={styles.noCity}>{citySearchError ? 'Şehirler yüklenemedi. İnternet bağlantını kontrol edip yeniden ara.' : 'Bu aramayla eşleşen şehir bulunamadı.'}</Text>
        )}

        <WeatherCard
          cityName={selectedCity.name}
          coordinates={{ latitude: selectedCity.latitude, longitude: selectedCity.longitude }}
        />
        <Text style={styles.footerNote}>Kendi rotanı kur; güzel şeyler yolda karşına çıkar.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 36 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 21 },
  brandMark: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: COLORS.lavender },
  brandMarkText: { color: COLORS.primary, fontSize: 25, fontWeight: '700' },
  brandCopy: { flex: 1, marginLeft: 11 },
  brand: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '800', letterSpacing: 1.6 },
  brandCaption: { marginTop: 3, color: COLORS.muted, fontSize: FONT_SIZE.small },
  headerCounter: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 18 },
  headerCounterText: { color: COLORS.primary, fontSize: FONT_SIZE.small, fontWeight: '700' },
  heroCard: { minHeight: 208, justifyContent: 'center', overflow: 'hidden', padding: 20, borderRadius: 24, backgroundColor: COLORS.lavender },
  heroTopline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  heroEyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  heroIndex: { color: COLORS.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  heroTitle: { maxWidth: 255, color: COLORS.text, fontSize: 27, lineHeight: 32, fontWeight: '800' },
  heroDescription: { maxWidth: 255, marginTop: 9, color: COLORS.muted, fontSize: 13, lineHeight: 19 },
  routeArt: { position: 'absolute', top: 69, right: 21, width: 35, height: 83, alignItems: 'center' },
  routeStopTop: { width: 12, height: 12, borderWidth: 2, borderColor: COLORS.primary, borderRadius: 6, backgroundColor: COLORS.lavender, zIndex: 1 },
  routeLine: { position: 'absolute', top: 8, height: 66, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: COLORS.primary },
  routeStopBottom: { position: 'absolute', bottom: 0, width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: COLORS.surface },
  routeArrow: { color: COLORS.primary, fontSize: 18, fontWeight: '700' },
  heroStamp: { position: 'absolute', right: 65, bottom: 16, width: 45, height: 45, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(121,89,163,0.25)', borderRadius: 23, transform: [{ rotate: '-10deg' }] },
  heroStampText: { color: COLORS.primary, fontSize: 8, lineHeight: 10, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  searchBox: { minHeight: 52, flexDirection: 'row', alignItems: 'center', marginTop: 17, paddingHorizontal: 15, borderWidth: 1, borderColor: COLORS.border, borderRadius: 15, backgroundColor: COLORS.surface },
  searchIcon: { marginRight: 9, color: COLORS.primary, fontSize: 27, lineHeight: 30 },
  searchInput: { flex: 1, paddingVertical: 11, color: COLORS.text, fontSize: FONT_SIZE.body },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 25, marginBottom: 13 },
  sectionTitle: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  sectionSubtitle: { marginTop: 4, color: COLORS.muted, fontSize: FONT_SIZE.small },
  sectionLink: { color: COLORS.primary, fontSize: FONT_SIZE.small, fontWeight: '700' },
  directoryButton: { minHeight: 68, flexDirection: 'row', alignItems: 'center', marginBottom: 14, paddingHorizontal: 14, borderRadius: 17, backgroundColor: COLORS.surface },
  directoryIcon: { color: COLORS.primary, fontSize: 27 },
  directoryCopy: { flex: 1, marginLeft: 10 },
  directoryTitle: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '800' },
  directoryDescription: { marginTop: 3, color: COLORS.muted, fontSize: 11 },
  directoryArrow: { color: COLORS.primary, fontSize: 25 },
  cityList: { paddingRight: 22, gap: 11 },
  cityCard: { width: 210, minHeight: 136, justifyContent: 'space-between', padding: 15, borderRadius: 19 },
  cityCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cityNumber: { color: COLORS.primary, fontSize: FONT_SIZE.small, fontWeight: '800', letterSpacing: 1 },
  cityIconCircle: { width: 37, height: 37, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.65)' },
  cityIcon: { fontSize: 20 },
  cityName: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  cityDescription: { maxWidth: 175, marginTop: 4, color: COLORS.muted, fontSize: FONT_SIZE.small },
  noCity: { paddingVertical: 22, color: COLORS.muted, fontSize: FONT_SIZE.body },
  searchStatus: { minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchStatusText: { color: COLORS.muted, fontSize: FONT_SIZE.body },
  footerNote: { marginTop: 20, color: COLORS.muted, fontSize: FONT_SIZE.small, fontStyle: 'italic', textAlign: 'center' },
});
