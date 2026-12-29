export type CaptchaLocale = "zh-CN" | "en";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface SliderCaptchaMessages {
  widgetLabel: string;
  dialogLabel: string;
  closeLabel: string;
  title: string;
  refreshLabel: string;
  loading: string;
  dragHint: string;
  dragging: string;
  verifying: string;
  success: string;
  successTimed: (durationMs: number) => string;
  rejected: string;
  retrying: string;
  expired: string;
  loadError: string;
  verifyError: string;
  rateLimited: string;
  ticketExpired: string;
  backgroundAlt: string;
  pieceAlt: string;
  sliderLabel: string;
  expiresIn: (seconds: number) => string;
  dragValue: (percent: number) => string;
}

export interface ReactSliderCaptchaConfig {
  /** Captcha service origin. Omit it when the browser and service share an origin. */
  baseUrl?: string;
  locale?: CaptchaLocale;
  messages?: Partial<SliderCaptchaMessages>;
  requestInit?: RequestInit;
  fetch?: FetchLike;
}

export type SliderCaptchaState =
  | "preparing"
  | "ready"
  | "opening"
  | "presenting"
  | "verifying"
  | "success"
  | "error";

export type OpenSliderCaptcha = () => Promise<string | null>;
export type CancelSliderCaptcha = () => void;
export type ResetSliderCaptcha = () => void;

export interface SliderCaptchaHookResult {
  readonly open: OpenSliderCaptcha;
  readonly cancel: CancelSliderCaptcha;
  readonly reset: ResetSliderCaptcha;
  readonly state: SliderCaptchaState;
}

export type UseSliderCaptcha = () => SliderCaptchaHookResult;

export type SliderCaptchaErrorCode =
  | "INVALID_CONTAINER"
  | "INVALID_RESPONSE"
  | "NETWORK_ERROR"
  | "HTTP_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "TICKET_EXPIRED"
  | "ABORTED"
  | "DESTROYED";

export declare class SliderCaptchaError extends Error {
  readonly code: SliderCaptchaErrorCode;
  readonly status: number | undefined;
  readonly cause: unknown;
  constructor(
    code: SliderCaptchaErrorCode,
    message: string,
    details?: { status?: number; cause?: unknown },
  );
}

export declare function createSliderCaptcha(
  config?: ReactSliderCaptchaConfig,
): UseSliderCaptcha;
