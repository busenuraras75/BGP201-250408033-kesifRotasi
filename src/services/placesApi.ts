import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Place } from '../types';

type OsmElement = {
  type: string;
  id: number;
  tags?: Record<string, string>;
  center?: { lat: number; lon: number };
  lat?: number;
  lon?: number;
};

type PlacesCache = { savedAt: number; places: Place[] };
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

function isCachedPlaces(value: unknown): value is PlacesCache {
  return typeof value === 'object' && value !== null &&
    'savedAt' in value && typeof value.savedAt === 'number' &&
    'places' in value && Array.isArray(value.places);
}

const DEMO_PLACE_TEMPLATES = [
  ['Tarihi Çarşı', 'Tarih', 'Şehrin yerel hikâyesini keşfedebileceğin canlı bir durak.'],
  ['Şehir Tarihi Kalesi', 'Tarih', 'Şehri yukarıdan izleyebileceğin tarihî bir rota.'],
  ['Arkeoloji Alanı', 'Tarih', 'Bölgenin geçmişinden izler taşıyan keşif noktası.'],
  ['Kent Müzesi', 'Müze', 'Şehrin kültürünü ve günlük yaşamını anlatan müze.'],
  ['Yerel Kültür Müzesi', 'Müze', 'Yerel sanat, el işi ve gelenekleri bir araya getiren müze.'],
  ['Sanat Galerisi', 'Müze', 'Dönemsel sergileriyle sakin bir kültür molası.'],
  ['Yöresel Lezzetler Evi', 'Yemek', 'Şehrin sevilen yerel tatlarını deneyebileceğin restoran.'],
  ['Merkez Kahve Durağı', 'Yemek', 'Kısa bir mola ve kahve için keyifli bir durak.'],
  ['Geleneksel Mutfağı', 'Yemek', 'Bölge mutfağından günlük ve geleneksel seçenekler.'],
  ['Şehir Seyir Tepesi', 'Doğa', 'Gün batımını izlemek için manzaralı bir açık hava noktası.'],
  ['Kent Parkı', 'Doğa', 'Yürüyüş ve dinlenme için yeşil bir şehir alanı.'],
  ['Doğa Yürüyüş Rotası', 'Doğa', 'Kısa bir yürüyüşle çevreyi keşfedebileceğin rota.'],
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getCategory(tags: Record<string, string>): string | null {
  const amenity = tags.amenity;
  if (amenity && ['restaurant', 'cafe', 'fast_food', 'food_court', 'ice_cream'].includes(amenity)) return 'Yemek';
  if (tags.tourism === 'museum' || tags.tourism === 'gallery' || tags.tourism === 'artwork') return 'Müze';
  if (tags.leisure === 'park' || tags.leisure === 'garden' || tags.leisure === 'nature_reserve' ||
      ['beach', 'peak', 'waterfall', 'cave_entrance', 'hot_spring'].includes(tags.natural ?? '')) return 'Doğa';
  if (tags.tourism || tags.historic) return 'Tarih';
  return null;
}

function toPlace(element: OsmElement, cityName: string): Place | null {
  const tags = element.tags;
  if (!tags?.name) return null;
  const category = getCategory(tags);
  if (!category) return null;

  const extra = tags.cuisine || tags.tourism || tags.historic || tags.leisure || tags.natural;
  const descriptions: Record<string, string> = {
    Tarih: 'OpenStreetMap üzerinde kayıtlı gezilecek yer.',
    Müze: 'OpenStreetMap üzerinde kayıtlı müze veya sanat galerisi.',
    Yemek: 'OpenStreetMap üzerinde kayıtlı yeme içme noktası.',
    Doğa: 'OpenStreetMap üzerinde kayıtlı açık hava noktası.',
  };
  const icons: Record<string, string> = { Tarih: '🏛️', Müze: '🖼️', Yemek: '🍽️', Doğa: '🌿' };
  return {
    id: `osm-${element.type}-${element.id}`,
    name: tags['name:tr'] || tags.name,
    cityName,
    category,
    summary: extra ? extra.replace(/_/g, ' ') : descriptions[category]!,
    description: descriptions[category]!,
    icon: icons[category]!,
    ...((typeof element.lat === 'number' && typeof element.lon === 'number') ||
      (typeof element.center?.lat === 'number' && typeof element.center.lon === 'number')
      ? { location: {
          latitude: element.lat ?? element.center!.lat,
          longitude: element.lon ?? element.center!.lon,
        } }
      : {}),
  };
}

export function getDemoPlaces(cityName: string): Place[] {
  return DEMO_PLACE_TEMPLATES.map(([name, category, description], index) => ({
    id: `demo-${cityName.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9ğüşöçıİĞÜŞÖÇ]+/gi, '-')}-${index}`,
    name: `${cityName} ${name}`,
    cityName,
    category,
    summary: 'Demo içerik · API bağlantısı yeniden kurulunca gerçek yerler gösterilir.',
    description,
    icon: category === 'Tarih' ? '🏛️' : category === 'Müze' ? '🖼️' : category === 'Yemek' ? '🍽️' : '🌿',
  }));
}

export async function fetchCityPlaces(latitude: number, longitude: number, cityName: string): Promise<Place[]> {
  const lat = latitude.toFixed(5);
  const lon = longitude.toFixed(5);
  const cacheKey = `kesif-rotasi:places:v2:${cityName.toLocaleLowerCase('tr-TR')}:${latitude.toFixed(2)}:${longitude.toFixed(2)}`;
  let cached: PlacesCache | null = null;
  try {
    const raw = await AsyncStorage.getItem(cacheKey);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isCachedPlaces(parsed)) {
        cached = parsed;
        if (Date.now() - parsed.savedAt < CACHE_TTL_MS) return parsed.places;
      }
    }
  } catch {
    // Continue with the live request when local storage is unavailable.
  }

  const tourismTags = 'attraction|museum|gallery|viewpoint|zoo|aquarium|theme_park|artwork|picnic_site|camp_site';
  const natureTags = 'beach|peak|waterfall|cave_entrance|hot_spring';
  const foodTags = 'restaurant|cafe|fast_food|food_court|ice_cream';
  const safeCityName = cityName.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const queryForProvince = `[out:json][timeout:60];area["boundary"="administrative"]["admin_level"~"4|6"]["name"="${safeCityName}"]->.province;(nwr(area.province)["name"]["tourism"~"${tourismTags}"];nwr(area.province)["name"]["historic"];nwr(area.province)["name"]["leisure"~"park|garden|nature_reserve"];nwr(area.province)["name"]["natural"~"${natureTags}"];nwr(area.province)["name"]["amenity"~"${foodTags}"];);out center tags 1000;`;
  const queryForFallback = `[out:json][timeout:40];(nwr(around:25000,${lat},${lon})["name"]["tourism"~"${tourismTags}"];nwr(around:25000,${lat},${lon})["name"]["historic"];nwr(around:25000,${lat},${lon})["name"]["leisure"~"park|garden|nature_reserve"];nwr(around:25000,${lat},${lon})["name"]["natural"~"${natureTags}"];nwr(around:25000,${lat},${lon})["name"]["amenity"~"${foodTags}"];);out center tags 1000;`;

  async function loadElements(query: string) {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: `data=${encodeURIComponent(query)}`,
    });
    if (!response.ok) throw new Error('Gezilecek yer servisine şu anda ulaşılamıyor.');
    const data: unknown = await response.json();
    if (!isRecord(data) || !Array.isArray(data.elements)) throw new Error('Yer bilgileri okunamadı.');
    return data.elements.filter((item): item is OsmElement =>
      isRecord(item) && typeof item.type === 'string' && typeof item.id === 'number' && isRecord(item.tags),
    );
  }

  let elements: OsmElement[];
  try {
    elements = await loadElements(queryForProvince);
    if (elements.length === 0) elements = await loadElements(queryForFallback);
  } catch {
    if (cached) return cached.places;
    throw new Error('Gezilecek yer servisine şu anda ulaşılamıyor.');
  }
  const seen = new Set<string>();
  const places = elements
    .map((element) => toPlace(element, cityName))
    .filter((place): place is Place => {
      if (!place || seen.has(place.id)) return false;
      seen.add(place.id);
      return true;
    });
  try {
    await AsyncStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), places } satisfies PlacesCache));
  } catch {
    // A successful network result remains usable when caching fails.
  }
  return places;
}
