export type WeatherData = {
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  icon: string;
};

type Coordinates = {
  latitude: number;
  longitude: number;
};

type CurrentWeather = {
  temperature_2m: number;
  relative_humidity_2m: number;
  weather_code: number;
  wind_speed_10m: number;
};

type OpenMeteoResponse = {
  current: CurrentWeather;
};

const CITY_COORDINATES: Record<string, Coordinates> = {
  İstanbul: { latitude: 41.0082, longitude: 28.9784 },
  İzmir: { latitude: 38.4237, longitude: 27.1428 },
  Mardin: { latitude: 37.3212, longitude: 40.7245 },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isWeatherResponse(value: unknown): value is OpenMeteoResponse {
  if (!isRecord(value) || !isRecord(value.current)) {
    return false;
  }

  const current = value.current;
  return (
    typeof current.temperature_2m === 'number' &&
    typeof current.relative_humidity_2m === 'number' &&
    typeof current.weather_code === 'number' &&
    typeof current.wind_speed_10m === 'number'
  );
}

function getCondition(code: number): { condition: string; icon: string } {
  if (code === 0) return { condition: 'Açık', icon: '☀️' };
  if (code === 1) return { condition: 'Genellikle açık', icon: '🌤️' };
  if (code === 2) return { condition: 'Parçalı bulutlu', icon: '⛅' };
  if (code === 3) return { condition: 'Kapalı', icon: '☁️' };
  if (code === 45 || code === 48) return { condition: 'Sisli', icon: '🌫️' };
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: 'Çiseleyen yağmur', icon: '🌦️' };
  if ([61, 63, 65, 66, 67].includes(code)) return { condition: 'Yağmurlu', icon: '🌧️' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'Karlı', icon: '❄️' };
  if ([80, 81, 82].includes(code)) return { condition: 'Sağanak yağışlı', icon: '🌧️' };
  if ([95, 96, 99].includes(code)) return { condition: 'Gök gürültülü', icon: '⛈️' };
  return { condition: 'Değişken hava', icon: '🌤️' };
}

export async function fetchCityWeather(cityName: string): Promise<WeatherData> {
  const coordinates = CITY_COORDINATES[cityName];
  if (!coordinates) {
    throw new Error('Bu şehir için hava durumu bilgisi bulunamadı.');
  }

  const query = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
    timezone: 'auto',
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query.toString()}`);

  if (!response.ok) {
    throw new Error('Hava durumu servisine şu anda ulaşılamıyor.');
  }

  const result: unknown = await response.json();
  if (!isWeatherResponse(result)) {
    throw new Error('Hava durumu yanıtı beklenen biçimde değil.');
  }

  const condition = getCondition(result.current.weather_code);
  return {
    temperature: result.current.temperature_2m,
    humidity: result.current.relative_humidity_2m,
    windSpeed: result.current.wind_speed_10m,
    condition: condition.condition,
    icon: condition.icon,
  };
}
