import { NativeSliderCaptchaController } from "./controller.js";
import type { SliderCaptchaConfig, SliderCaptchaController } from "./controller.js";

export { SliderCaptcha } from "./slider-captcha.js";
export { NativeSliderCaptchaController } from "./controller.js";
export { SliderCaptchaError } from "./errors.js";
export { resolveMessages } from "./messages.js";
export type { SliderCaptchaErrorCode } from "./errors.js";
export type {
  SliderCaptchaConfig,
  SliderCaptchaController,
  SliderCaptchaState,
} from "./controller.js";
export type {
  CaptchaLocale,
  CaptchaState,
  CaptchaTicket,
  FetchLike,
  SliderCaptchaInstance,
  SliderCaptchaMessages,
  SliderCaptchaOptions,
  WaitForTicketOptions,
} from "./types.js";

export function createSliderCaptcha(config: SliderCaptchaConfig = {}): SliderCaptchaController {
  return new NativeSliderCaptchaController(config);
}
