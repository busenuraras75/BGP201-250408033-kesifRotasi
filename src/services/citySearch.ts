export type City = {
  id: number;
  name: string;
  country: string;
  countryCode: string;
  admin1?: string;
  latitude: number;
  longitude: number;
};

type CitySearchResponse = { results?: unknown };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readCity(value: unknown): City | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'number' || typeof value.name !== 'string' ||
    typeof value.country !== 'string' || typeof value.country_code !== 'string' ||
    typeof value.latitude !== 'number' ||
    typeof value.longitude !== 'number'
  ) return null;
  return {
    id: value.id,
    name: value.name,
    country: value.country,
    countryCode: value.country_code,
    latitude: value.latitude,
    longitude: value.longitude,
    ...(typeof value.admin1 === 'string' ? { admin1: value.admin1 } : {}),
  };
}

export async function searchCities(searchText: string): Promise<City[]> {
  const query = new URLSearchParams({
    name: searchText.trim(),
    count: '100',
    language: 'tr',
    countryCode: 'TR',
  });
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${query.toString()}`);
  if (!response.ok) throw new Error('Şehir arama servisine ulaşılamadı.');

  const data: unknown = await response.json();
  if (!isRecord(data)) throw new Error('Şehir arama yanıtı okunamadı.');
  const results = (data as CitySearchResponse).results;
  if (!Array.isArray(results)) return [];
  return results
    .map(readCity)
    .filter((city): city is City => city !== null && city.countryCode === 'TR');
}
