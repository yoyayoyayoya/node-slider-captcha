import { onDestroy } from "svelte";
import type { Readable } from "svelte/store";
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

export interface SliderCaptchaSvelteResult {
  readonly open: () => Promise<string | null>;
  readonly cancel: () => void;
  readonly reset: () => void;
  readonly state: Readable<SliderCaptchaState>;
}

export function createSliderCaptcha(config: SliderCaptchaConfig = {}): () => SliderCaptchaSvelteResult {
  return function useSliderCaptcha(): SliderCaptchaSvelteResult {
    let controller: SliderCaptchaController | null = null;
    let current: SliderCaptchaState = "preparing";
    const subscribers = new Set<(value: SliderCaptchaState) => void>();
    const publish = (next: SliderCaptchaState): void => {
      current = next;
      for (const subscriber of [...subscribers]) subscriber(next);
    };
    const state: Readable<SliderCaptchaState> = {
      subscribe(run) {
        subscribers.add(run);
        run(current);
        return () => { subscribers.delete(run); };
      },
    };
    const ensure = (): SliderCaptchaController => {
      if (!controller) {
        controller = createNativeController(config);
        controller.subscribe(publish);
      }
      return controller;
    };
    onDestroy(() => { controller?.destroy(); controller = null; subscribers.clear(); });
    if (typeof window !== "undefined") ensure();
    return {
      open: () => ensure().open(),
      cancel: () => ensure().cancel(),
      reset: () => ensure().reset(),
      state,
    };
  };
}
