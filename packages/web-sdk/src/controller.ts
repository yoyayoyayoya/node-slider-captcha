import { createModalOverlay, type ModalOverlay } from "./modal-overlay.js";
import { resolveMessages } from "./messages.js";
import { SliderCaptchaError } from "./errors.js";
import { SliderCaptcha } from "./slider-captcha.js";
import type {
  CaptchaLocale,
  CaptchaState as CoreState,
  CaptchaTicket,
  FetchLike,
  SliderCaptchaMessages,
  SliderCaptchaOptions,
} from "./types.js";

export type SliderCaptchaState = "preparing" | "ready" | "opening" | "presenting" | "verifying" | "success" | "error";

export interface SliderCaptchaConfig {
  baseUrl?: string;
  locale?: CaptchaLocale;
  messages?: Partial<SliderCaptchaMessages>;
  requestInit?: RequestInit;
  fetch?: FetchLike;
}

export interface SliderCaptchaController {
  readonly state: SliderCaptchaState;
  open(): Promise<string | null>;
  cancel(): void;
  reset(): void;
  subscribe(listener: (state: SliderCaptchaState) => void): () => void;
  destroy(): void;
}

interface PendingOpen {
  readonly promise: Promise<string | null>;
  readonly resolve: (value: string | null) => void;
  readonly reject: (error: unknown) => void;
  readonly abort: AbortController;
  settled: boolean;
}

function pendingOpen(): PendingOpen {
  let resolve!: (value: string | null) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<string | null>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject, abort: new AbortController(), settled: false };
}

function mapState(core: CoreState, visible: boolean, pending: boolean): SliderCaptchaState {
  if (core === "loading") return visible ? "opening" : "preparing";
  if (core === "idle") return visible ? "presenting" : pending ? "opening" : "ready";
  if (core === "dragging") return "presenting";
  if (core === "verifying") return "verifying";
  if (core === "success") return "success";
  if (core === "error") return visible && pending ? "presenting" : "error";
  return "error";
}

export class NativeSliderCaptchaController implements SliderCaptchaController {
  private readonly overlay: ModalOverlay;
  private readonly runtime: SliderCaptcha;
  private readonly listeners = new Set<(state: SliderCaptchaState) => void>();
  private _state: SliderCaptchaState = "preparing";
  private coreState: CoreState = "loading";
  private visible = false;
  private pending: PendingOpen | null = null;
  private destroyed = false;

  constructor(config: SliderCaptchaConfig = {}) {
    if (typeof document === "undefined") throw new SliderCaptchaError("INVALID_CONTAINER", "SliderCaptcha requires a browser DOM");
    const messages = resolveMessages(config.locale, config.messages);
    this.overlay = createModalOverlay({ dialogLabel: messages.dialogLabel, closeLabel: messages.closeLabel });
    this.overlay.setCancelHandler(() => this.cancel());
    const options: SliderCaptchaOptions = {
      container: this.overlay.mount,
      autoRefreshOnFailure: true,
      onStateChange: (next) => {
        this.coreState = next;
        this.updateState();
      },
      onError: (error) => {
        const pending = this.pending;
        if (pending) this.finishWithError(pending, error);
        else this.updateState();
      },
    };
    if (config.baseUrl !== undefined) options.baseUrl = config.baseUrl;
    if (config.locale !== undefined) options.locale = config.locale;
    if (config.messages !== undefined) options.messages = config.messages;
    if (config.requestInit !== undefined) options.requestInit = config.requestInit;
    if (config.fetch !== undefined) options.fetch = config.fetch;
    this.runtime = new SliderCaptcha(options);
  }

  get state(): SliderCaptchaState { return this._state; }

  subscribe(listener: (state: SliderCaptchaState) => void): () => void {
    this.listeners.add(listener);
    listener(this._state);
    return () => this.listeners.delete(listener);
  }

  open(): Promise<string | null> {
    if (this.destroyed) return Promise.reject(new SliderCaptchaError("DESTROYED", "This captcha controller was destroyed"));
    if (this.pending) return this.pending.promise;
    const pending = pendingOpen();
    this.pending = pending;
    this.visible = true;
    this.overlay.show();
    this.updateState();
    this.runtime.waitForTicket({ signal: pending.abort.signal })
      .then((ticket) => this.finishWithTicket(pending, ticket.ticket))
      .catch((error: unknown) => this.finishWithError(pending, error));
    if (this.coreState === "error") void this.runtime.refresh().catch(() => undefined);
    return pending.promise;
  }

  cancel(): void {
    const pending = this.pending;
    if (!pending) return;
    const state = this.coreState;
    this.settle(pending, null);
    this.visible = false;
    this.overlay.hide();
    if (state === "dragging" || state === "verifying") this.runtime.cancel();
    this.updateState();
  }

  reset(): void {
    const pending = this.pending;
    if (pending) this.settle(pending, null);
    this.visible = false;
    this.overlay.hide();
    this.coreState = "loading";
    this.emit("preparing");
    void this.runtime.refresh().catch(() => undefined);
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.pending) this.settle(this.pending, null);
    this.listeners.clear();
    this.overlay.setCancelHandler(() => undefined);
    this.runtime.destroy();
    this.overlay.destroy();
  }

  private settle(pending: PendingOpen, value: string | null): void {
    if (pending.settled) return;
    pending.settled = true;
    if (this.pending === pending) this.pending = null;
    pending.abort.abort();
    pending.resolve(value);
  }

  private finishWithTicket(pending: PendingOpen, ticket: string): void {
    if (this.pending !== pending) return;
    this.visible = false;
    this.overlay.hide();
    this.settle(pending, ticket);
    void this.runtime.refresh().catch(() => undefined);
    this.updateState();
  }

  private finishWithError(pending: PendingOpen, error: unknown): void {
    if (this.pending !== pending) return;
    this.visible = false;
    this.overlay.hide();
    if (!pending.settled) {
      pending.settled = true;
      if (this.pending === pending) this.pending = null;
      pending.abort.abort();
      pending.reject(error instanceof SliderCaptchaError ? error : new SliderCaptchaError("NETWORK_ERROR", "Unexpected slider captcha error", { cause: error }));
    }
    this.updateState();
  }

  private updateState(): void { this.emit(mapState(this.coreState, this.visible, this.pending !== null)); }

  private emit(next: SliderCaptchaState): void {
    if (this._state === next && this.listeners.size === 0) return;
    this._state = next;
    for (const listener of [...this.listeners]) listener(next);
  }
}
