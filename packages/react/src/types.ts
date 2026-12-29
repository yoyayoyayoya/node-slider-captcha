import type {
  CaptchaLocale,
  FetchLike,
  SliderCaptchaMessages,
} from "@node-slider-captcha/web-sdk";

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
