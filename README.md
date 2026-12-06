# openweathermap-fetcher

[![npm version](https://img.shields.io/npm/v/openweathermap-fetcher.svg)](https://www.npmjs.com/package/openweathermap-fetcher)
[![npm downloads](https://img.shields.io/npm/dm/openweathermap-fetcher.svg)](https://www.npmjs.com/package/openweathermap-fetcher)
[![CI](https://github.com/SubramanyaKS/openweathermap-fetcher/actions/workflows/ci.yml/badge.svg)](https://github.com/SubramanyaKS/openweathermap-fetcher/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A **zero-dependency**, fully typed OpenWeatherMap API client built on the native Fetch API for Node.js (18+), Edge runtimes, and browsers.

## Features

- ⚡ **Zero Dependencies:** Uses native `fetch` (no `axios` bloat).
- 🔒 **Full TypeScript Types:** Typed `WeatherResponse`, `ForecastResponse`, `Units`, and `OpenWeatherError`.
- 🌡️ **Units & Localization:** Configure `units` (`"metric"`, `"imperial"`, `"standard"`) and `lang` globally or per call.
- 🧠 **Optional TTL Caching:** Built-in in-memory `cacheTtlMs` to protect your free-tier OpenWeatherMap quota.
- ⏱️ **Timeouts & AbortSignal:** Configurable `timeoutMs` and standard `AbortSignal` cancellation.

## Installation

```bash
npm install openweathermap-fetcher
```

## Quick Start

```ts
import { OpenWeatherMap, OpenWeatherError } from "openweathermap-fetcher";

const weather = new OpenWeatherMap({
  apiKey: process.env.OPENWEATHER_API_KEY!,
  units: "metric",       // °C ("standard" | "metric" | "imperial")
  lang: "en",
  cacheTtlMs: 5 * 60_000, // optional 5-minute cache
  timeoutMs: 10_000,
});

try {
  const current = await weather.fetchWeatherDataByCityName("Bengaluru");
  console.log(`${current.name}: ${current.main.temp}°C`);

  const iconUrl = OpenWeatherMap.getIconUrl(current.weather[0].icon);
  console.log("Icon:", iconUrl);
} catch (error) {
  if (error instanceof OpenWeatherError) {
    console.error(`OpenWeather error (${error.statusCode}):`, error.message);
  }
}
```

## Methods

| Method | Description |
| :--- | :--- |
| `fetchWeatherDataByCityName(city, options?)` | Current weather by city name |
| `fetchWeatherDataByCoordinates(lat, lon, options?)` | Current weather by coordinates (`number \| string`) |
| `fetchForecastDataByCityName(city, options?)` | 5-day / 3-hour forecast by city name |
| `fetchForecastDataByCoordinates(lat, lon, options?)` | 5-day / 3-hour forecast by coordinates (`number \| string`) |
| `clearCache()` | Clears all cached responses |
| `OpenWeatherMap.getIconUrl(iconCode, size?)` | Returns the weather icon PNG URL (`"1x" \| "2x" \| "4x"`) |

## Contribution

Contributions are welcome! Please follow our [Contribution Guidelines](https://github.com/SubramanyaKS/openweathermap-fetcher/blob/main/CONTRIBUTING.md).

## Author

[Subramanya KS](https://github.com/SubramanyaKS)

## License

MIT — see [LICENSE](./LICENSE) for details.
