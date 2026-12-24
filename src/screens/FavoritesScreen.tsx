import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TabAndStackScreenProps } from '../navigation/types';
import { COLORS, FONT_SIZE } from '../constants/theme';
import EmptyState from '../components/EmptyState';
import { useSavedPlaces } from '../context/SavedPlacesContext';

type Props = TabAndStackScreenProps<'Favorites'>;

export default function FavoritesScreen({ navigation }: Props) {
  const { favoritePlaces } = useSavedPlaces();

  if (favoritePlaces.length === 0) {
    return <EmptyState icon="♡" title="Favorilerim" description="Beğendiğin yerleri favorilerine eklediğinde burada bulacaksın." />;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={favoritePlaces}
        keyExtractor={(place) => place.id}
        ListHeaderComponent={<View style={styles.header}><Text style={styles.title}>Favorilerim</Text><Text style={styles.subtitle}>{favoritePlaces.length} kayıtlı yer</Text></View>}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('PlaceDetail', item)} style={styles.card} accessibilityRole="button">
            <View style={styles.iconBox}><Text style={styles.icon}>{item.icon}</Text></View>
            <View style={styles.copy}><Text style={styles.category}>{item.category.toLocaleUpperCase('tr-TR')}</Text><Text style={styles.name}>{item.name}</Text><Text style={styles.city}>{item.cityName}</Text></View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 22, paddingBottom: 32 },
  header: { marginBottom: 18 },
  title: { color: COLORS.text, fontSize: FONT_SIZE.title, fontWeight: '800' },
  subtitle: { marginTop: 5, color: COLORS.muted, fontSize: FONT_SIZE.small },
  card: { minHeight: 82, flexDirection: 'row', alignItems: 'center', marginBottom: 10, padding: 12, borderRadius: 18, backgroundColor: COLORS.surface },
  iconBox: { width: 55, height: 55, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: COLORS.mint },
  icon: { fontSize: 27 },
  copy: { flex: 1, marginLeft: 12 },
  category: { color: COLORS.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  name: { marginTop: 3, color: COLORS.text, fontSize: FONT_SIZE.body, fontWeight: '800' },
  city: { marginTop: 3, color: COLORS.muted, fontSize: FONT_SIZE.small },
  arrow: { color: COLORS.muted, fontSize: 25 },
});
