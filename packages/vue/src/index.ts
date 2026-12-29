import { onMounted, onUnmounted, readonly, ref, type Ref } from "vue";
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

export interface SliderCaptchaVueResult {
  readonly open: () => Promise<string | null>;
  readonly cancel: () => void;
  readonly reset: () => void;
  readonly state: Readonly<Ref<SliderCaptchaState>>;
}

export function createSliderCaptcha(config: SliderCaptchaConfig = {}): () => SliderCaptchaVueResult {
  return function useSliderCaptcha(): SliderCaptchaVueResult {
    const state = ref<SliderCaptchaState>("preparing");
    let controller: SliderCaptchaController | null = null;
    const ensure = (): SliderCaptchaController => {
      if (!controller) {
        controller = createNativeController(config);
        controller.subscribe((next) => { state.value = next; });
      }
      return controller;
    };
    onMounted(() => { ensure(); });
    onUnmounted(() => { controller?.destroy(); controller = null; });
    return {
      open: () => ensure().open(),
      cancel: () => ensure().cancel(),
      reset: () => ensure().reset(),
      state: readonly(state),
    };
  };
}
