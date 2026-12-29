import { SliderCaptchaError } from "./errors.js";
import type { FetchLike } from "./types.js";

export interface ChallengePayload {
  challengeId: string;
  background: string;
  piece: string;
  canvas: { width: number; height: number };
  pieceBox: { width: number; height: number; top: number };
  expiresInMs: number;
}

export interface VerifyPayload {
  challengeId: string;
  progressBps: number;
  durationMs?: number;
  trail?: Array<{ p: number; t: number }>;
}

export type VerifyResponse =
  | { success: true; ticket: string; expiresInMs: number }
  | { success: false; code: string };

export interface CaptchaHttpOptions {
  baseUrl: string;
  challengePath: string;
  verifyPath: string;
  fetchImpl: FetchLike;
  requestInit?: RequestInit;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isImageSource(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 5_000_000) return false;
  if (/^data:image\/(?:png|webp|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(value)) return true;
  return /^(?:https?:\/\/|blob:|\/(?!\/)|(?:\.{1,2}\/)?[A-Za-z0-9_-][^:]*\.(?:png|webp|jpe?g|gif)(?:[?#].*)?$)/i.test(
    value,
  );
}

export function isChallengePayload(value: unknown): value is ChallengePayload {
  if (!isRecord(value) || !isRecord(value.canvas) || !isRecord(value.pieceBox)) return false;
  const { challengeId, background, piece, canvas, pieceBox, expiresInMs } = value;
  if (typeof challengeId !== "string" || challengeId.length < 16 || challengeId.length > 128) return false;
  if (!isImageSource(background) || !isImageSource(piece)) return false;
  if (!isPositiveNumber(canvas.width) || !isPositiveNumber(canvas.height)) return false;
  if (canvas.width > 4096 || canvas.height > 4096) return false;
  if (!isPositiveNumber(pieceBox.width) || !isPositiveNumber(pieceBox.height)) return false;
  if (pieceBox.width > canvas.width || pieceBox.height > canvas.height) return false;
  if (typeof pieceBox.top !== "number" || !Number.isFinite(pieceBox.top) || pieceBox.top < 0) return false;
  if (pieceBox.top + pieceBox.height > canvas.height) return false;
  return isPositiveNumber(expiresInMs);
}

export function isVerifyResponse(value: unknown): value is VerifyResponse {
  if (!isRecord(value) || typeof value.success !== "boolean") return false;
  if (value.success === false) return typeof value.code === "string";
  return (
    typeof value.ticket === "string" &&
    value.ticket.length >= 16 &&
    value.ticket.length <= 512 &&
    isPositiveNumber(value.expiresInMs)
  );
}

export function joinEndpoint(baseUrl: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = baseUrl.replace(/\/+$/, "");
  const suffix = path.replace(/^\/+/, "");
  return `${base}/${suffix}`;
}

export class CaptchaHttpClient {
  private readonly challengeUrl: string;
  private readonly verifyUrl: string;

  constructor(private readonly options: CaptchaHttpOptions) {
    this.challengeUrl = joinEndpoint(options.baseUrl, options.challengePath);
    this.verifyUrl = joinEndpoint(options.baseUrl, options.verifyPath);
  }

  async createChallenge(signal: AbortSignal): Promise<ChallengePayload> {
    const headers = this.headers();
    // Some servers reject an empty body when Content-Type is application/json.
    headers.delete("Content-Type");
    const payload = await this.request(this.challengeUrl, { method: "POST", headers, signal });
    if (!isChallengePayload(payload)) {
      throw new SliderCaptchaError("INVALID_RESPONSE", "Challenge response failed validation");
    }
    return payload;
  }

  async verify(input: VerifyPayload, signal: AbortSignal): Promise<VerifyResponse> {
    const headers = this.headers();
    headers.set("Content-Type", "application/json");
    const payload = await this.request(this.verifyUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(input),
      signal,
    });
    if (!isVerifyResponse(payload)) {
      throw new SliderCaptchaError("INVALID_RESPONSE", "Verification response failed validation");
    }
    return payload;
  }

  private headers(): Headers {
    const headers = new Headers(this.options.requestInit?.headers);
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    return headers;
  }

  private async request(url: string, init: RequestInit): Promise<unknown> {
    let response: Response;
    try {
      response = await this.options.fetchImpl(url, {
        ...this.options.requestInit,
        ...init,
      });
    } catch (error) {
      if (init.signal?.aborted) throw error;
      throw new SliderCaptchaError("NETWORK_ERROR", "Could not reach the captcha service", { cause: error });
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch (error) {
      if (!response.ok) {
        throw this.httpError(response.status, error);
      }
      throw new SliderCaptchaError("INVALID_RESPONSE", "Captcha service returned invalid JSON", {
        status: response.status,
        cause: error,
      });
    }

    if (!response.ok) throw this.httpError(response.status);
    return payload;
  }

  private httpError(status: number, cause?: unknown): SliderCaptchaError {
    if (status === 429) {
      return new SliderCaptchaError("RATE_LIMITED", "Captcha request was rate limited", { status });
    }
    if (status >= 500) {
      return new SliderCaptchaError("SERVER_ERROR", `Captcha service returned HTTP ${status}`, { status });
    }
    const details: { status: number; cause?: unknown } = { status };
    if (cause !== undefined) details.cause = cause;
    return new SliderCaptchaError("HTTP_ERROR", `Captcha service returned HTTP ${status}`, details);
  }
}
