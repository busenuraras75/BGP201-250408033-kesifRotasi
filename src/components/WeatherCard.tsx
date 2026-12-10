import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { fetchCityWeather } from '../services/weatherApi';
import type { WeatherData } from '../services/weatherApi';
import type { Coordinates } from '../services/weatherApi';

type Props = {
  cityName: string;
  coordinates: Coordinates;
};

export default function WeatherCard({ cityName, coordinates }: Props) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setHasError(false);
    setWeather(null);

    fetchCityWeather(coordinates)
      .then((data) => {
        if (isActive) setWeather(data);
      })
      .catch(() => {
        if (isActive) setHasError(true);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [cityName, coordinates.latitude, coordinates.longitude, retryCount]);

  function openAttribution() {
    void Linking.openURL('https://open-meteo.com/en/licence').catch(() => undefined);
  }

  return (
    <View style={styles.card}>
      <View style={styles.headingRow}>
        <Text style={styles.title}>Hava durumu</Text>
        <Text style={styles.cityName}>{cityName}</Text>
      </View>

      {isLoading ? (
        <View style={styles.statusRow}>
          <ActivityIndicator color={COLORS.primary} />
          <Text style={styles.statusText}>Hava durumu yükleniyor…</Text>
        </View>
      ) : hasError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>Hava durumu alınamadı. İnternet bağlantını kontrol edip tekrar deneyebilirsin.</Text>
          <Pressable onPress={() => setRetryCount((count) => count + 1)} style={styles.retryButton}>
            <Text style={styles.retryText}>Yeniden dene</Text>
          </Pressable>
        </View>
      ) : weather ? (
        <View>
          <View style={styles.weatherRow}>
            <Text style={styles.weatherIcon}>{weather.icon}</Text>
            <Text style={styles.temperature}>{Math.round(weather.temperature)}°</Text>
            <Text style={styles.condition}>{weather.condition}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detail}>Nem %{Math.round(weather.humidity)}</Text>
            <Text style={styles.detail}>Rüzgâr {Math.round(weather.windSpeed)} km/sa</Text>
          </View>
        </View>
      ) : null}

      <Pressable onPress={openAttribution} accessibilityRole="link" style={styles.attribution}>
        <Text style={styles.attributionText}>Hava verisi: Open-Meteo · CC BY 4.0</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
  },
  headingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '800' },
  cityName: { color: COLORS.muted, fontSize: FONT_SIZE.small },
  statusRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusText: { color: COLORS.muted, fontSize: FONT_SIZE.body },
  errorBox: { paddingTop: 12 },
  errorText: { color: COLORS.text, fontSize: FONT_SIZE.small, lineHeight: 19 },
  retryButton: { alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 14, backgroundColor: COLORS.mint },
  retryText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '700' },
  weatherRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 11 },
  weatherIcon: { fontSize: 34 },
  temperature: { color: COLORS.text, fontSize: 30, fontWeight: '800' },
  condition: { flex: 1, color: COLORS.muted, fontSize: FONT_SIZE.body },
  detailsRow: { flexDirection: 'row', gap: 18, paddingTop: 4 },
  detail: { color: COLORS.muted, fontSize: FONT_SIZE.small },
  attribution: { alignSelf: 'flex-start', marginTop: 12 },
  attributionText: { color: COLORS.primary, fontSize: 11, textDecorationLine: 'underline' },
});
