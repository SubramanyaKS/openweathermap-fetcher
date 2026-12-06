import { BASEURL } from "./constant.js";
import { OpenWeatherError } from "./error.js";
import type {
  ApiConfig,
  ForecastResponse,
  RequestOptions,
  Units,
  WeatherResponse,
} from "./types.js";

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

export class OpenWeatherMap {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly units?: Units;
  private readonly lang?: string;
  private readonly timeoutMs: number;
  private readonly cacheTtlMs: number;
  private readonly fetchImpl: typeof globalThis.fetch;
  private readonly cache = new Map<string, CacheEntry<unknown>>();

  constructor({
    apiKey,
    baseUrl = BASEURL,
    units,
    lang,
    timeoutMs = 10_000,
    cacheTtlMs = 0,
    fetch: customFetch,
  }: ApiConfig) {
    if (!apiKey || !apiKey.trim()) {
      throw new OpenWeatherError("API key is required.", 400);
    }

    this.apiKey = apiKey.trim();
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    this.units = units;
    this.lang = lang;
    this.timeoutMs = timeoutMs;
    this.cacheTtlMs = cacheTtlMs;
    this.fetchImpl = customFetch ?? globalThis.fetch;
  }

  private buildUrl(
    endpoint: string,
    params: Record<string, string | number | undefined>
  ): string {
    const cleanEndpoint = endpoint.replace(/^\/+/, "");
    const url = new URL(cleanEndpoint, this.baseUrl);
    url.searchParams.set("appid", this.apiKey);

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }

    return url.toString();
  }

  private async apiCall<T>(
    endpoint: string,
    params: Record<string, string | number | undefined>,
    options: RequestOptions = {}
  ): Promise<T> {
    const url = this.buildUrl(endpoint, {
      ...params,
      units: options.units ?? this.units,
      lang: options.lang ?? this.lang,
    });

    if (this.cacheTtlMs > 0 && !options.skipCache) {
      const cached = this.cache.get(url);
      if (cached && cached.expiresAt > Date.now()) {
        return cached.data as T;
      }
      if (cached) {
        this.cache.delete(url);
      }
    }

    const controller = new AbortController();
    const timeoutId =
      this.timeoutMs > 0
        ? setTimeout(() => controller.abort(new Error("Request timed out")), this.timeoutMs)
        : undefined;

    const onExternalAbort = () => controller.abort(options.signal?.reason);
    if (options.signal) {
      if (options.signal.aborted) {
        if (timeoutId) clearTimeout(timeoutId);
        throw new OpenWeatherError("Request was aborted.", 499, options.signal.reason);
      }
      options.signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const response = await this.fetchImpl(url, { signal: controller.signal });
      const data = (await response.json().catch(() => null)) as
        | (T & { message?: string })
        | null;

      if (!response.ok) {
        const message =
          data?.message || response.statusText || `HTTP error ${response.status}`;
        throw new OpenWeatherError(message, response.status);
      }

      if (this.cacheTtlMs > 0 && !options.skipCache) {
        this.cache.set(url, {
          data,
          expiresAt: Date.now() + this.cacheTtlMs,
        });
      }

      return data as T;
    } catch (error: unknown) {
      if (error instanceof OpenWeatherError) {
        throw error;
      }
      if (error instanceof Error && error.name === "AbortError") {
        throw new OpenWeatherError(
          `Request timed out or aborted after ${this.timeoutMs}ms.`,
          408,
          error
        );
      }
      const message = error instanceof Error ? error.message : "Network request failed.";
      throw new OpenWeatherError(message, 500, error);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      options.signal?.removeEventListener("abort", onExternalAbort);
    }
  }

  /** Clears all cached weather responses */
  public clearCache(): void {
    this.cache.clear();
  }

  /** Builds the OpenWeatherMap weather icon URL for an icon code (e.g. "10d") */
  public static getIconUrl(iconCode: string, size: "1x" | "2x" | "4x" = "2x"): string {
    const suffix = size === "1x" ? "" : `@${size}`;
    return `https://openweathermap.org/img/wn/${iconCode}${suffix}.png`;
  }

  public fetchWeatherDataByCityName(
    cityName: string,
    options?: RequestOptions
  ): Promise<WeatherResponse> {
    return this.apiCall<WeatherResponse>("weather", { q: cityName }, options);
  }

  public fetchWeatherDataByCoordinates(
    latitude: number | string,
    longitude: number | string,
    options?: RequestOptions
  ): Promise<WeatherResponse> {
    return this.apiCall<WeatherResponse>(
      "weather",
      { lat: latitude, lon: longitude },
      options
    );
  }

  public fetchForecastDataByCityName(
    cityName: string,
    options?: RequestOptions
  ): Promise<ForecastResponse> {
    return this.apiCall<ForecastResponse>("forecast", { q: cityName }, options);
  }

  public fetchForecastDataByCoordinates(
    latitude: number | string,
    longitude: number | string,
    options?: RequestOptions
  ): Promise<ForecastResponse> {
    return this.apiCall<ForecastResponse>(
      "forecast",
      { lat: latitude, lon: longitude },
      options
    );
  }
}
