import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TabAndStackScreenProps } from '../navigation/types';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { useSavedPlaces } from '../context/SavedPlacesContext';
import type { Place } from '../types';

type Props = TabAndStackScreenProps<'TripPlan'>;

export default function TripPlanScreen({ navigation }: Props) {
  const { plannedPlaces } = useSavedPlaces();

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={plannedPlaces}
        keyExtractor={(place) => place.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Gezi planım</Text>
              <Text style={styles.subtitle}>Gitmek istediğin yerleri burada topla.</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('AddPlace')} style={styles.addButton} accessibilityRole="button">
              <Text style={styles.addButtonText}>+ Yer ekle</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => <PlannedPlaceCard place={item} onPress={() => navigation.navigate('PlaceDetail', item)} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🧳</Text>
            <Text style={styles.emptyTitle}>Planın henüz boş</Text>
            <Text style={styles.emptyText}>“Yer ekle” düğmesiyle gitmek istediğin yerleri ekleyebilirsin.</Text>
          </View>
        }
      />
    </View>
  );
}

type CardProps = {
  place: Place;
  onPress: () => void;
};

function PlannedPlaceCard({ place, onPress }: CardProps) {
  return (
    <Pressable onPress={onPress} style={styles.placeCard}>
      <Text style={styles.placeIcon}>{place.icon}</Text>
      <View style={styles.placeCopy}>
        <Text style={styles.placeName}>{place.name}</Text>
        <Text style={styles.placeMeta}>{place.cityName} · {place.category}</Text>
      </View>
      <Text style={styles.arrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { flexGrow: 1, padding: 22, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, gap: 12 },
  title: { color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: '800' },
  subtitle: { marginTop: 5, color: COLORS.muted, fontSize: FONT_SIZE.small },
  addButton: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 14, backgroundColor: COLORS.primary },
  addButtonText: { color: COLORS.surface, fontSize: FONT_SIZE.small, fontWeight: '700' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 50 },
  emptyIcon: { fontSize: 44 },
  emptyTitle: { marginTop: 14, color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  emptyText: { marginTop: 7, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 21, textAlign: 'center' },
  placeCard: { minHeight: 80, flexDirection: 'row', alignItems: 'center', marginBottom: 10, padding: 14, borderRadius: 17, backgroundColor: COLORS.surface },
  placeIcon: { fontSize: 30 },
  placeCopy: { flex: 1, marginLeft: 12 },
  placeName: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '800' },
  placeMeta: { marginTop: 4, color: COLORS.muted, fontSize: FONT_SIZE.small },
  arrow: { color: COLORS.muted, fontSize: 24 },
});
