import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, FONT_SIZE } from '../constants/theme';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PlaceDetail'>;

export default function PlaceDetailScreen({ route }: Props) {
  const place = route.params;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.illustration}>
        <Text style={styles.illustrationIcon}>{place.icon}</Text>
      </View>
      <Text style={styles.category}>{place.category.toUpperCase()}</Text>
      <Text style={styles.title}>{place.name}</Text>
      <Text style={styles.city}>{place.cityName}</Text>
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Bu yer hakkında</Text>
        <Text style={styles.description}>{place.description}</Text>
      </View>
      <View style={styles.note}>
        <Text style={styles.noteText}>
          Bu yeri favorilere veya gezi planına ekleme seçeneklerini sonraki adımlarda bağlayacağız.
        </Text>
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
  infoCard: { marginTop: 22, padding: 18, borderRadius: 20, backgroundColor: COLORS.surface },
  infoTitle: { color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  description: { marginTop: 9, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 23 },
  note: { marginTop: 14, padding: 15, borderRadius: 16, backgroundColor: COLORS.peach },
  noteText: { color: COLORS.text, fontSize: FONT_SIZE.small, lineHeight: 19 },
});
