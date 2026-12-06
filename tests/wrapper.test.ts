import { describe, it, expect, vi } from "vitest";
import { OpenWeatherError, OpenWeatherMap } from "../src/index.js";

function mockJsonResponse(body: unknown, status = 200, statusText = "OK") {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

describe("OpenWeatherMap", () => {
  it("throws OpenWeatherError when apiKey is missing", () => {
    expect(() => new OpenWeatherMap({ apiKey: "" })).toThrow(OpenWeatherError);
  });

  it("fetches current weather by city name with units and lang params", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      mockJsonResponse({ name: "Delhi", main: { temp: 30 } })
    );

    const client = new OpenWeatherMap({
      apiKey: "test-key",
      units: "metric",
      lang: "en",
      fetch: fetchMock,
    });

    const data = await client.fetchWeatherDataByCityName("Delhi");
    expect(data.name).toBe("Delhi");

    const calledUrl = new URL(fetchMock.mock.calls[0]![0] as string);
    expect(calledUrl.pathname).toBe("/data/2.5/weather");
    expect(calledUrl.searchParams.get("q")).toBe("Delhi");
    expect(calledUrl.searchParams.get("appid")).toBe("test-key");
    expect(calledUrl.searchParams.get("units")).toBe("metric");
    expect(calledUrl.searchParams.get("lang")).toBe("en");
  });

  it("accepts numeric or string coordinates for weather and forecast", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockJsonResponse({ name: "Bengaluru" }))
      .mockResolvedValueOnce(mockJsonResponse({ list: [] }));

    const client = new OpenWeatherMap({ apiKey: "test-key", fetch: fetchMock });

    await client.fetchWeatherDataByCoordinates(12.9716, 77.5946);
    await client.fetchForecastDataByCoordinates("12.9716", "77.5946");

    const firstUrl = new URL(fetchMock.mock.calls[0]![0] as string);
    const secondUrl = new URL(fetchMock.mock.calls[1]![0] as string);

    expect(firstUrl.pathname).toBe("/data/2.5/weather");
    expect(firstUrl.searchParams.get("lat")).toBe("12.9716");
    expect(secondUrl.pathname).toBe("/data/2.5/forecast");
    expect(secondUrl.searchParams.get("lon")).toBe("77.5946");
  });

  it("throws OpenWeatherError with statusCode and API message on HTTP errors", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      mockJsonResponse({ message: "city not found" }, 404, "Not Found")
    );

    const client = new OpenWeatherMap({ apiKey: "test-key", fetch: fetchMock });

    await expect(client.fetchWeatherDataByCityName("NoSuchCity")).rejects.toMatchObject({
      name: "OpenWeatherError",
      statusCode: 404,
      message: "city not found",
    });
  });

  it("caches responses when cacheTtlMs is set and supports clearCache()", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockJsonResponse({ name: "Mumbai", main: { temp: 31 } }))
      .mockResolvedValueOnce(mockJsonResponse({ name: "Mumbai", main: { temp: 32 } }));

    const client = new OpenWeatherMap({
      apiKey: "test-key",
      cacheTtlMs: 60_000,
      fetch: fetchMock,
    });

    const first = await client.fetchWeatherDataByCityName("Mumbai");
    const second = await client.fetchWeatherDataByCityName("Mumbai");
    expect(first.main.temp).toBe(31);
    expect(second.main.temp).toBe(31);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    client.clearCache();
    const third = await client.fetchWeatherDataByCityName("Mumbai");
    expect(third.main.temp).toBe(32);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("builds icon URLs via OpenWeatherMap.getIconUrl()", () => {
    expect(OpenWeatherMap.getIconUrl("10d")).toBe("https://openweathermap.org/img/wn/10d@2x.png");
    expect(OpenWeatherMap.getIconUrl("01n", "4x")).toBe("https://openweathermap.org/img/wn/01n@4x.png");
    expect(OpenWeatherMap.getIconUrl("01d", "1x")).toBe("https://openweathermap.org/img/wn/01d.png");
  });
});
