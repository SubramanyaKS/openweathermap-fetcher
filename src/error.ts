import type { ApiError } from "./types.js";

export class OpenWeatherError extends Error implements ApiError {
  public readonly statusCode: number;
  public readonly cause?: unknown;

  constructor(message: string, statusCode: number, cause?: unknown) {
    super(message);
    this.name = "OpenWeatherError";
    this.statusCode = statusCode;
    this.cause = cause;
    Object.setPrototypeOf(this, OpenWeatherError.prototype);
  }
}
