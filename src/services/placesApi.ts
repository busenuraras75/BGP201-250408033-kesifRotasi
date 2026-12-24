import type { Place } from '../types';

type OsmElement = {
  type: string;
  id: number;
  tags?: Record<string, string>;
  center?: { lat: number; lon: number };
};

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
  if (tags.tourism === 'museum' || tags.tourism === 'gallery') return 'Müze';
  if (tags.leisure === 'park' || tags.natural === 'beach' || tags.natural === 'peak') return 'Doğa';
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
  const query = `[out:json][timeout:25];(node(around:8000,${lat},${lon})["name"]["tourism"~"attraction|museum|gallery|viewpoint"];way(around:8000,${lat},${lon})["name"]["tourism"~"attraction|museum|gallery|viewpoint"];relation(around:8000,${lat},${lon})["name"]["tourism"~"attraction|museum|gallery|viewpoint"];node(around:8000,${lat},${lon})["name"]["historic"];way(around:8000,${lat},${lon})["name"]["historic"];node(around:8000,${lat},${lon})["name"]["amenity"~"restaurant|cafe|fast_food|food_court|ice_cream"];way(around:8000,${lat},${lon})["name"]["amenity"~"restaurant|cafe|fast_food|food_court|ice_cream"];node(around:8000,${lat},${lon})["name"]["leisure"="park"];way(around:8000,${lat},${lon})["name"]["leisure"="park"];node(around:8000,${lat},${lon})["name"]["natural"~"beach|peak"];way(around:8000,${lat},${lon})["name"]["natural"~"beach|peak"];);out center tags 100;`;
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(query)}`,
  });
  if (!response.ok) throw new Error('Gezilecek yer servisine şu anda ulaşılamıyor.');

  const data: unknown = await response.json();
  if (!isRecord(data) || !Array.isArray(data.elements)) throw new Error('Yer bilgileri okunamadı.');
  const elements = data.elements.filter((item): item is OsmElement =>
    isRecord(item) && typeof item.type === 'string' && typeof item.id === 'number' && isRecord(item.tags),
  );
  const seen = new Set<string>();
  return elements
    .map((element) => toPlace(element, cityName))
    .filter((place): place is Place => {
      if (!place || seen.has(place.id)) return false;
      seen.add(place.id);
      return true;
    });
}
