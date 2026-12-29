import { createSignal, onCleanup, onMount, type Accessor } from "solid-js";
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

export interface SliderCaptchaSolidResult {
  readonly open: () => Promise<string | null>;
  readonly cancel: () => void;
  readonly reset: () => void;
  readonly state: Accessor<SliderCaptchaState>;
}

export function createSliderCaptcha(config: SliderCaptchaConfig = {}): () => SliderCaptchaSolidResult {
  return function useSliderCaptcha(): SliderCaptchaSolidResult {
    const [state, setState] = createSignal<SliderCaptchaState>("preparing");
    let controller: SliderCaptchaController | null = null;
    const ensure = (): SliderCaptchaController => {
      if (!controller) {
        controller = createNativeController(config);
        controller.subscribe(setState);
      }
      return controller;
    };
    onMount(() => { ensure(); });
    onCleanup(() => { controller?.destroy(); controller = null; });
    return {
      open: () => ensure().open(),
      cancel: () => ensure().cancel(),
      reset: () => ensure().reset(),
      state,
    };
  };
}
