# Changelog

## [1.2.0] - 2026-12-04

### Added
- Full TypeScript response types (`WeatherResponse`, `ForecastResponse`, `Units`, `RequestOptions`) in `src/types.ts`.
- Proper `OpenWeatherError extends Error` class with `statusCode` and `cause`.
- Support for `units` (`"metric" | "imperial" | "standard"`), `lang`, `timeoutMs`, `AbortSignal`, optional `cacheTtlMs` caching (`clearCache()`), injectable `fetch`, and `OpenWeatherMap.getIconUrl()`.
- Numeric (`number | string`) coordinate support.
- Vitest test suite and GitHub Actions CI.

### Changed
- Removed `axios` dependency in favor of native `fetch` (zero runtime dependencies).
- Migrated build to `tsup` with dual ESM/CJS `exports` — fixing Node ESM `ERR_MODULE_NOT_FOUND` imports.

## [1.1.0] - 2024-11-18
- Initial Axios-based OpenWeatherMap wrapper.
