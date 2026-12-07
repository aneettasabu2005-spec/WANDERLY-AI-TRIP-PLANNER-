const weatherCache = new Map();
const geoCache = new Map();
const CACHE_MS = 20 * 60 * 1000;

function cacheGet(cache, key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.time > CACHE_MS) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function cacheSet(cache, key, value) {
  cache.set(key, { time: Date.now(), value });
  return value;
}

export async function geocodePlace(query) {
  const clean = String(query || '').trim();
  if (!clean) return null;
  const key = clean.toLowerCase();
  const cached = cacheGet(geoCache, key);
  if (cached) return cached;

  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.searchParams.set('name', clean);
    url.searchParams.set('count', '1');
    url.searchParams.set('language', 'en');
    url.searchParams.set('format', 'json');
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Geocoder returned ${response.status}`);
    const data = await response.json();
    const result = data.results?.[0];
    if (!result) return null;
    const value = {
      name: result.name,
      country: result.country || '',
      countryCode: result.country_code || '',
      admin1: result.admin1 || '',
      latitude: result.latitude,
      longitude: result.longitude,
      timezone: result.timezone || '',
      source: 'open-meteo',
    };
    return cacheSet(geoCache, key, value);
  } catch (error) {
    console.warn('[geo] Geocoding unavailable:', error.message);
    return null;
  }
}

const weatherCodeMap = {
  0: { label: 'Clear sky', icon: 'sun' },
  1: { label: 'Mainly clear', icon: 'sun' },
  2: { label: 'Partly cloudy', icon: 'cloud-sun' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Fog', icon: 'fog' },
  48: { label: 'Rime fog', icon: 'fog' },
  51: { label: 'Light drizzle', icon: 'drizzle' },
  53: { label: 'Drizzle', icon: 'drizzle' },
  55: { label: 'Heavy drizzle', icon: 'drizzle' },
  56: { label: 'Freezing drizzle', icon: 'drizzle' },
  57: { label: 'Freezing drizzle', icon: 'drizzle' },
  61: { label: 'Light rain', icon: 'rain' },
  63: { label: 'Rain', icon: 'rain' },
  65: { label: 'Heavy rain', icon: 'rain' },
  66: { label: 'Freezing rain', icon: 'rain' },
  67: { label: 'Freezing rain', icon: 'rain' },
  71: { label: 'Light snow', icon: 'snow' },
  73: { label: 'Snow', icon: 'snow' },
  75: { label: 'Heavy snow', icon: 'snow' },
  77: { label: 'Snow grains', icon: 'snow' },
  80: { label: 'Rain showers', icon: 'rain' },
  81: { label: 'Rain showers', icon: 'rain' },
  82: { label: 'Violent showers', icon: 'rain' },
  85: { label: 'Snow showers', icon: 'snow' },
  86: { label: 'Snow showers', icon: 'snow' },
  95: { label: 'Thunderstorm', icon: 'storm' },
  96: { label: 'Thunderstorm', icon: 'storm' },
  99: { label: 'Thunderstorm', icon: 'storm' },
};

export function weatherInfo(code) {
  return weatherCodeMap[code] || { label: 'Mixed conditions', icon: 'cloud' };
}

export async function getWeather(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const key = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const cached = cacheGet(weatherCache, key);
  if (cached) return cached;

  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(latitude));
    url.searchParams.set('longitude', String(longitude));
    url.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    );
    url.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max',
    );
    url.searchParams.set('timezone', 'auto');
    url.searchParams.set('forecast_days', '7');

    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
    const data = await response.json();
    const current = data.current || {};
    const daily = data.daily || {};
    const value = {
      current: {
        temperature: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        precipitation: current.precipitation,
        windSpeed: Math.round(current.wind_speed_10m),
        isDay: Boolean(current.is_day),
        code: current.weather_code,
        ...weatherInfo(current.weather_code),
      },
      daily: (daily.time || []).map((date, index) => ({
        date,
        code: daily.weather_code?.[index],
        ...weatherInfo(daily.weather_code?.[index]),
        max: Math.round(daily.temperature_2m_max?.[index]),
        min: Math.round(daily.temperature_2m_min?.[index]),
        precipitationProbability: daily.precipitation_probability_max?.[index] ?? 0,
        sunrise: daily.sunrise?.[index],
        sunset: daily.sunset?.[index],
      })),
      timezone: data.timezone,
      units: data.current_units || {},
      source: 'open-meteo',
      fetchedAt: new Date().toISOString(),
    };
    return cacheSet(weatherCache, key, value);
  } catch (error) {
    console.warn('[weather] Forecast unavailable:', error.message);
    return null;
  }
}
