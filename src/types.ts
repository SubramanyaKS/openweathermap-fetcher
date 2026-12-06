export type Units = "standard" | "metric" | "imperial";

export interface ApiConfig {
  /** OpenWeatherMap API key */
  apiKey: string;
  /** Override base API URL (default: https://api.openweathermap.org/data/2.5/) */
  baseUrl?: string;
  /** Temperature/wind units: "standard" (Kelvin), "metric" (°C), or "imperial" (°F) */
  units?: Units;
  /** Language code for localized weather descriptions (e.g. "en", "hi", "es") */
  lang?: string;
  /** Request timeout in milliseconds (default: 10000) */
  timeoutMs?: number;
  /** Optional in-memory cache TTL in milliseconds (default: 0 = disabled) */
  cacheTtlMs?: number;
  /** Optional custom fetch implementation (useful for testing or fetch-retry-logic) */
  fetch?: typeof globalThis.fetch;
}

export interface RequestOptions {
  units?: Units;
  lang?: string;
  signal?: AbortSignal;
  skipCache?: boolean;
}

export interface ApiError {
  statusCode: number;
  message: string;
}

export interface Coordinates {
  lon: number;
  lat: number;
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface MainWeatherMetrics {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
  sea_level?: number;
  grnd_level?: number;
}

export interface WindInfo {
  speed: number;
  deg: number;
  gust?: number;
}

export interface WeatherResponse {
  coord: Coordinates;
  weather: WeatherCondition[];
  base: string;
  main: MainWeatherMetrics;
  visibility: number;
  wind: WindInfo;
  clouds: { all: number };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

export interface ForecastItem {
  dt: number;
  main: MainWeatherMetrics;
  weather: WeatherCondition[];
  clouds: { all: number };
  wind: WindInfo;
  visibility: number;
  pop: number;
  dt_txt: string;
}

export interface ForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: ForecastItem[];
  city: {
    id: number;
    name: string;
    coord: Coordinates;
    country: string;
    population: number;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}
