import { useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TabAndStackScreenProps } from '../navigation/types';
import { COLORS, FONT_SIZE } from '../constants/theme';
import WeatherCard from '../components/WeatherCard';

type Props = TabAndStackScreenProps<'Explore'>;

type CityIdea = {
  name: string;
  description: string;
  icon: string;
  color: string;
};

const CITY_IDEAS: CityIdea[] = [
  { name: 'İstanbul', description: 'Tarih, kıyı ve ara sokaklar', icon: '🏛️', color: COLORS.mint },
  { name: 'İzmir', description: 'Sahil boyunca küçük molalar', icon: '🌊', color: COLORS.peach },
  { name: 'Mardin', description: 'Taş sokaklar, eski hikâyeler', icon: '🏘️', color: COLORS.lavender },
];

export default function HomeScreen({ navigation }: Props) {
  const [selectedCity, setSelectedCity] = useState<CityIdea>(CITY_IDEAS[0]!);
  const [citySearch, setCitySearch] = useState('');
  const visibleCities = useMemo(
    () => CITY_IDEAS.filter((city) => city.name.toLowerCase().includes(citySearch.trim().toLowerCase())),
    [citySearch],
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={COLORS.background} />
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
            placeholder="Şehir ara"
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
            onPress={() => navigation.navigate('Places', { cityName: selectedCity.name })}
            accessibilityRole="button"
          >
            <Text style={styles.sectionLink}>Yerleri gör ↗</Text>
          </Pressable>
        </View>

        {visibleCities.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityList}>
            {visibleCities.map((city, index) => {
              const isSelected = selectedCity.name === city.name;
              return (
                <Pressable
                  key={city.name}
                  onPress={() => setSelectedCity(city)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={[
                    styles.cityCard,
                    {
                      backgroundColor: city.color,
                      borderColor: isSelected ? COLORS.primary : 'transparent',
                      borderWidth: isSelected ? 1.5 : 0,
                    },
                  ]}
                >
                  <View style={styles.cityCardTop}>
                    <Text style={styles.cityNumber}>0{index + 1}</Text>
                    <View style={styles.cityIconCircle}><Text style={styles.cityIcon}>{city.icon}</Text></View>
                  </View>
                  <View>
                    <Text style={styles.cityName}>{city.name}</Text>
                    <Text style={styles.cityDescription}>{city.description}</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : (
          <Text style={styles.noCity}>Bu isimde bir şehir önerisi bulamadım.</Text>
        )}

        <WeatherCard cityName={selectedCity.name} />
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
  cityList: { paddingRight: 22, gap: 11 },
  cityCard: { width: 210, minHeight: 136, justifyContent: 'space-between', padding: 15, borderRadius: 19 },
  cityCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cityNumber: { color: COLORS.primary, fontSize: FONT_SIZE.small, fontWeight: '800', letterSpacing: 1 },
  cityIconCircle: { width: 37, height: 37, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.65)' },
  cityIcon: { fontSize: 20 },
  cityName: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  cityDescription: { maxWidth: 175, marginTop: 4, color: COLORS.muted, fontSize: FONT_SIZE.small },
  noCity: { paddingVertical: 22, color: COLORS.muted, fontSize: FONT_SIZE.body },
  footerNote: { marginTop: 20, color: COLORS.muted, fontSize: FONT_SIZE.small, fontStyle: 'italic', textAlign: 'center' },
});
