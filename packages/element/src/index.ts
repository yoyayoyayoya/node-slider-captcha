import {
  SliderCaptchaError,
  createSliderCaptcha as createNativeController,
  type SliderCaptchaConfig,
  type SliderCaptchaController,
  type SliderCaptchaState,
  type SliderCaptchaMessages,
} from "@node-slider-captcha/web-sdk";

export { SliderCaptchaError };
export type { SliderCaptchaConfig, SliderCaptchaState };
export type { CaptchaLocale, SliderCaptchaMessages } from "@node-slider-captcha/web-sdk";

export class SliderCaptchaElement extends HTMLElement {
  static get observedAttributes(): string[] { return ["base-url", "locale"]; }
  private controller: SliderCaptchaController | null = null;
  private _messages: Partial<SliderCaptchaMessages> | undefined;

  connectedCallback(): void {
    if (!this.controller) this.createController();
  }

  disconnectedCallback(): void {
    this.controller?.destroy();
    this.controller = null;
  }

  attributeChangedCallback(): void {
    this.recreateController();
  }

  /** Override individual strings or provide a complete custom language. */
  get messages(): Partial<SliderCaptchaMessages> | undefined { return this._messages; }
  set messages(value: Partial<SliderCaptchaMessages> | undefined) {
    if (value === this._messages) return;
    this._messages = value;
    this.recreateController();
  }

  get state(): SliderCaptchaState { return this.controller?.state ?? "preparing"; }

  async open(): Promise<string | null> {
    const ticket = await (this.controller ?? this.createController()).open();
    if (ticket) this.dispatchEvent(new CustomEvent("ticket", { detail: { ticket } }));
    return ticket;
  }

  cancel(): void { this.controller?.cancel(); }
  reset(): void { this.controller?.reset(); }

  subscribe(listener: (state: SliderCaptchaState) => void): () => void {
    return (this.controller ?? this.createController()).subscribe(listener);
  }

  private createController(): SliderCaptchaController {
    const config: SliderCaptchaConfig = {};
    const baseUrl = this.getAttribute("base-url");
    const locale = this.getAttribute("locale");
    if (baseUrl) config.baseUrl = baseUrl;
    if (locale === "zh-CN" || locale === "en") config.locale = locale;
    if (this._messages !== undefined) config.messages = this._messages;
    this.controller = createNativeController(config);
    this.controller.subscribe((state) => {
      this.dispatchEvent(new CustomEvent("statechange", { detail: { state } }));
    });
    return this.controller;
  }

  private recreateController(): void {
    if (!this.isConnected || !this.controller) return;
    this.controller.destroy();
    this.controller = null;
    this.createController();
  }
}

export function defineSliderCaptchaElement(tagName = "slider-captcha"): typeof SliderCaptchaElement {
  if (typeof customElements !== "undefined" && !customElements.get(tagName)) {
    customElements.define(tagName, SliderCaptchaElement);
  }
  return SliderCaptchaElement;
}

if (typeof customElements !== "undefined") defineSliderCaptchaElement();
