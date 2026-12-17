import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TabAndStackScreenProps } from '../navigation/types';
import { COLORS, FONT_SIZE } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useSavedPlaces } from '../context/SavedPlacesContext';
import type { PlannedPlace } from '../services/plannedPlacesApi';

type Props = TabAndStackScreenProps<'TripPlan'>;

export default function TripPlanScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { plannedPlaces, isSyncing, toggleCompleted, removePlannedPlace } = useSavedPlaces();
  function confirmDelete(place: PlannedPlace) {
    Alert.alert('Yeri sil', `${place.name} gezi planından silinsin mi?`, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Sil', style: 'destructive', onPress: () => void removePlannedPlace(place.id) }]);
  }
  return <View style={styles.screen}><FlatList contentContainerStyle={styles.content} data={plannedPlaces} keyExtractor={(place) => place.id} ListHeaderComponent={<View><View style={styles.header}><View><Text style={styles.title}>Gezi planım</Text><Text style={styles.subtitle}>{user ? 'Hesabına kaydedilen yerler.' : 'Gitmek istediğin yerleri burada topla.'}</Text></View><Pressable onPress={() => navigation.navigate('AddPlace')} style={styles.addButton} accessibilityRole="button"><Text style={styles.addButtonText}>+ Yer ekle</Text></Pressable></View>{isSyncing ? <Text style={styles.syncText}>Planın senkronize ediliyor…</Text> : null}{!user ? <Text style={styles.loginHint}>Kalıcı kaydetmek için Profil sekmesinden giriş yap.</Text> : null}</View>} renderItem={({ item }) => <PlannedPlaceCard place={item} onToggle={() => void toggleCompleted(item)} onDelete={() => confirmDelete(item)} onPress={() => navigation.navigate('PlaceDetail', item)} />} ListEmptyComponent={<View style={styles.emptyState}><Text style={styles.emptyIcon}>🧳</Text><Text style={styles.emptyTitle}>Planın henüz boş</Text><Text style={styles.emptyText}>“Yer ekle” düğmesiyle gitmek istediğin yerleri ekleyebilirsin.</Text></View>} /></View>;
}

type CardProps = { place: PlannedPlace; onPress: () => void; onToggle: () => void; onDelete: () => void };
function PlannedPlaceCard({ place, onPress, onToggle, onDelete }: CardProps) {
  return <View style={[styles.placeCard, place.completed && styles.completedCard]}><Pressable onPress={onPress} style={styles.placeMain} accessibilityRole="button"><Text style={styles.placeIcon}>{place.icon}</Text><View style={styles.placeCopy}><Text style={[styles.placeName, place.completed && styles.completedText]}>{place.name}</Text><Text style={styles.placeMeta}>{place.cityName} · {place.category}</Text></View></Pressable><View style={styles.actions}><Pressable onPress={onToggle} style={styles.actionButton} accessibilityRole="button"><Text style={styles.actionText}>{place.completed ? 'Geri al' : 'Tamamla'}</Text></Pressable><Pressable onPress={onDelete} style={styles.deleteButton} accessibilityRole="button"><Text style={styles.deleteText}>Sil</Text></Pressable></View></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { flexGrow: 1, padding: 22, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 12 },
  title: { color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: '800' },
  subtitle: { maxWidth: 210, marginTop: 5, color: COLORS.muted, fontSize: FONT_SIZE.small },
  addButton: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 14, backgroundColor: COLORS.primary },
  addButtonText: { color: COLORS.surface, fontSize: FONT_SIZE.small, fontWeight: '700' },
  syncText: { marginBottom: 8, color: COLORS.primary, fontSize: FONT_SIZE.small },
  loginHint: { marginBottom: 10, color: COLORS.primaryDark, fontSize: FONT_SIZE.small },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 50 },
  emptyIcon: { fontSize: 44 },
  emptyTitle: { marginTop: 14, color: COLORS.text, fontSize: FONT_SIZE.subtitle, fontWeight: '800' },
  emptyText: { marginTop: 7, color: COLORS.muted, fontSize: FONT_SIZE.body, lineHeight: 21, textAlign: 'center' },
  placeCard: { marginBottom: 10, padding: 14, borderRadius: 17, backgroundColor: COLORS.surface },
  completedCard: { opacity: 0.7, backgroundColor: COLORS.mint },
  placeMain: { flexDirection: 'row', alignItems: 'center' },
  placeIcon: { fontSize: 30 },
  placeCopy: { flex: 1, marginLeft: 12 },
  placeName: { color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '800' },
  completedText: { textDecorationLine: 'line-through' },
  placeMeta: { marginTop: 4, color: COLORS.muted, fontSize: FONT_SIZE.small },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionButton: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.lavender },
  actionText: { color: COLORS.primaryDark, fontSize: FONT_SIZE.small, fontWeight: '700' },
  deleteButton: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.peach },
  deleteText: { color: '#9E4C42', fontSize: FONT_SIZE.small, fontWeight: '700' },
});
