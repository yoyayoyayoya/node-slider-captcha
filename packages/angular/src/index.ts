import { DestroyRef, PLATFORM_ID, inject, signal, type Signal } from "@angular/core";
import {
  SliderCaptchaError,
  createSliderCaptcha as createNativeController,
  type SliderCaptchaConfig,
  type SliderCaptchaController,
  type SliderCaptchaState,
} from "@node-slider-captcha/web-sdk";

export { SliderCaptchaError };
export type { SliderCaptchaConfig, SliderCaptchaState };
export type { CaptchaLocale, SliderCaptchaMessages } from "@node-slider-captcha/web-sdk";

export interface SliderCaptchaAngularResult {
  readonly open: () => Promise<string | null>;
  readonly cancel: () => void;
  readonly reset: () => void;
  readonly state: Signal<SliderCaptchaState>;
}

export function createSliderCaptcha(config: SliderCaptchaConfig = {}): () => SliderCaptchaAngularResult {
  return function useSliderCaptcha(): SliderCaptchaAngularResult {
    const destroyRef = inject(DestroyRef);
    const browser = inject(PLATFORM_ID) === "browser";
    const state = signal<SliderCaptchaState>("preparing");
    let controller: SliderCaptchaController | null = null;
    if (browser) {
      controller = createNativeController(config);
      const unsubscribe = controller.subscribe((next) => state.set(next));
      destroyRef.onDestroy(() => { unsubscribe(); controller?.destroy(); controller = null; });
    }
    return {
      open: () => controller ? controller.open() : Promise.resolve(null),
      cancel: () => controller?.cancel(),
      reset: () => controller?.reset(),
      state: state.asReadonly(),
    };
  };
}
