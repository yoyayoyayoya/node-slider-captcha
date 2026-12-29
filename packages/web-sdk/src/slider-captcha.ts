import { SliderCaptchaError } from "./errors.js";
import {
  CaptchaHttpClient,
  type ChallengePayload,
  type VerifyPayload,
} from "./http.js";
import { resolveMessages } from "./messages.js";
import { WIDGET_STYLES } from "./styles.js";
import type {
  CaptchaState,
  CaptchaTicket,
  FetchLike,
  SliderCaptchaInstance,
  SliderCaptchaMessages,
  SliderCaptchaOptions,
  WaitForTicketOptions,
} from "./types.js";

const BPS_SCALE = 10_000;
const MAX_DURATION_MS = 300_000;
const RETRY_DELAY_MS = 700;
const SUCCESS_HOLD_MS = 1_200;

const TEMPLATE = `
  <section class="card" part="card" data-role="card" data-state="loading">
    <header class="header">
      <div>
        <p class="kicker" data-role="kicker"></p>
        <h2 class="title" data-role="title"></h2>
      </div>
      <button class="refresh" part="refresh" type="button" data-role="refresh">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8.1 8.1 0 0 0-15.5-2M4 4v5h5M4 13a8.1 8.1 0 0 0 15.5 2M20 20v-5h-5"/></svg>
      </button>
    </header>
    <div class="stage" part="stage" data-state="loading" data-role="stage">
      <img class="background" part="background" data-role="background" draggable="false" />
      <img class="piece" part="piece" data-role="piece" draggable="false" />
      <div class="veil" part="veil" data-role="veil"><span class="spinner" aria-hidden="true"></span><span data-role="veil-text"></span></div>
    </div>
    <div class="slider-area">
      <div class="track" part="track" data-role="track">
        <div class="fill" data-role="fill" aria-hidden="true"></div>
        <span class="track-label" data-role="track-label" aria-hidden="true"></span>
        <button class="thumb" part="thumb" type="button" role="slider" data-role="thumb" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <svg class="thumb-arrows" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/><path d="m5 6 6 6-6 6" opacity=".45"/></svg>
          <svg class="thumb-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.4 4.4L19 7.3"/></svg>
        </button>
      </div>
    </div>
    <div class="status-row">
      <div class="status" part="status" data-role="status" data-tone="neutral" role="status" aria-live="polite"><span class="status-dot" aria-hidden="true"></span><span data-role="status-text"></span></div>
      <span class="ttl" part="ttl" data-role="ttl"></span>
    </div>
  </section>
`;

interface WidgetElements {
  card: HTMLElement;
  kicker: HTMLElement;
  title: HTMLElement;
  refresh: HTMLButtonElement;
  stage: HTMLElement;
  background: HTMLImageElement;
  piece: HTMLImageElement;
  veil: HTMLElement;
  veilText: HTMLElement;
  track: HTMLElement;
  fill: HTMLElement;
  trackLabel: HTMLElement;
  thumb: HTMLButtonElement;
  status: HTMLElement;
  statusText: HTMLElement;
  ttl: HTMLElement;
}

interface ActiveChallenge {
  data: ChallengePayload;
  progressBps: number;
  expiresAt: number;
}

interface DragState {
  pointerId: number;
  startClientX: number;
  startedAt: number;
  lastSampleAt: number;
  trail: Array<{ p: number; t: number }>;
}

interface TicketWaiter {
  resolve: (ticket: CaptchaTicket) => void;
  reject: (error: SliderCaptchaError) => void;
}

function element<T extends Element>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`Missing SDK template element: ${selector}`);
  return node;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function copyTicket(ticket: CaptchaTicket): CaptchaTicket {
  return { ticket: ticket.ticket, expiresInMs: ticket.expiresInMs, challengeId: ticket.challengeId };
}

export class SliderCaptcha implements SliderCaptchaInstance {
  readonly element: HTMLElement;

  private readonly shadow: ShadowRoot;
  private readonly els: WidgetElements;
  private readonly client: CaptchaHttpClient;
  private readonly messages: SliderCaptchaMessages;
  private readonly options: SliderCaptchaOptions;
  private readonly domListeners = new AbortController();
  private readonly waiters = new Set<TicketWaiter>();
  private resizeObserver: ResizeObserver | null = null;
  private tickTimer: number | null = null;
  private retryTimer: number | null = null;
  private successTimer: number | null = null;
  private activeController: AbortController | null = null;
  private generation = 0;
  private _state: CaptchaState = "loading";
  private current: ActiveChallenge | null = null;
  private currentTicket: CaptchaTicket | null = null;
  private ticketExpiresAt = 0;
  private drag: DragState | null = null;
  private keyboardStartedAt: number | null = null;
  private isDestroyed = false;

  constructor(options: SliderCaptchaOptions) {
    if (typeof document === "undefined") {
      throw new SliderCaptchaError("INVALID_CONTAINER", "SliderCaptcha requires a browser DOM");
    }
    this.options = options;
    this.messages = resolveMessages(options.locale, options.messages);

    let container: Element | null;
    try {
      container = typeof options.container === "string" ? document.querySelector(options.container) : options.container;
    } catch (error) {
      throw new SliderCaptchaError("INVALID_CONTAINER", "Invalid container selector", { cause: error });
    }
    if (!(container instanceof HTMLElement)) {
      throw new SliderCaptchaError("INVALID_CONTAINER", "Captcha container was not found");
    }

    const fetchImpl: FetchLike = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
    const httpOptions: ConstructorParameters<typeof CaptchaHttpClient>[0] = {
      baseUrl: options.baseUrl ?? "",
      challengePath: options.challengePath ?? "/api/captcha/slider",
      verifyPath: options.verifyPath ?? "/api/captcha/slider/verify",
      fetchImpl,
    };
    if (options.requestInit) httpOptions.requestInit = options.requestInit;
    this.client = new CaptchaHttpClient(httpOptions);

    this.element = document.createElement("div");
    this.element.setAttribute("data-nsc-slider-captcha", "");
    this.element.style.display = "block";
    container.append(this.element);
    this.shadow = this.element.attachShadow({ mode: "open" });
    this.shadow.innerHTML = `<style>${WIDGET_STYLES}</style>${TEMPLATE}`;
    this.els = {
      card: element(this.shadow, "[data-role='card']"),
      kicker: element(this.shadow, "[data-role='kicker']"),
      title: element(this.shadow, "[data-role='title']"),
      refresh: element(this.shadow, "[data-role='refresh']"),
      stage: element(this.shadow, "[data-role='stage']"),
      background: element(this.shadow, "[data-role='background']"),
      piece: element(this.shadow, "[data-role='piece']"),
      veil: element(this.shadow, "[data-role='veil']"),
      veilText: element(this.shadow, "[data-role='veil-text']"),
      track: element(this.shadow, "[data-role='track']"),
      fill: element(this.shadow, "[data-role='fill']"),
      trackLabel: element(this.shadow, "[data-role='track-label']"),
      thumb: element(this.shadow, "[data-role='thumb']"),
      status: element(this.shadow, "[data-role='status']"),
      statusText: element(this.shadow, "[data-role='status-text']"),
      ttl: element(this.shadow, "[data-role='ttl']"),
    };

    this.applyMessages();
    this.bindEvents();
    this.tickTimer = window.setInterval(() => this.updateTtl(), 250);
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.renderProgress());
      this.resizeObserver.observe(this.els.stage);
      this.resizeObserver.observe(this.els.track);
    }
    void this.refresh().catch(() => undefined);
  }

  get state(): CaptchaState {
    return this._state;
  }

  get ticket(): CaptchaTicket | null {
    if (!this.currentTicket || this.ticketExpiresAt <= Date.now()) return null;
    return copyTicket(this.currentTicket);
  }

  async refresh(): Promise<void> {
    if (this.isDestroyed) throw this.destroyedError();
    const generation = ++this.generation;
    const controller = new AbortController();
    this.activeController?.abort();
    this.activeController = controller;
    this.clearRetryTimer();
    this.deliverPendingSuccess();
    this.drag = null;
    this.current = null;
    this.currentTicket = null;
    this.ticketExpiresAt = 0;
    this.resetForLoading();
    this.setState("loading");
    this.setStatus(this.messages.loading, "neutral");

    try {
      const data = await this.client.createChallenge(controller.signal);
      if (!this.isCurrent(generation, controller)) return;
      await this.loadImages(data);
      if (!this.isCurrent(generation, controller)) return;
      this.current = { data, progressBps: 0, expiresAt: Date.now() + data.expiresInMs };
      this.renderProgress(0);
      this.setState("idle");
      this.setStatus(this.messages.dragHint, "neutral");
      this.updateTtl();
    } catch (error) {
      if (!this.isCurrent(generation, controller)) return;
      const normalized = this.normalizeError(error, "INVALID_RESPONSE");
      const text = normalized.code === "RATE_LIMITED" ? this.messages.rateLimited : this.messages.loadError;
      this.setState("error");
      this.els.veilText.textContent = text;
      this.setStatus(text, "error");
      this.els.ttl.textContent = "";
      this.invoke(() => this.options.onError?.(normalized));
      throw normalized;
    }
  }

  waitForTicket(options: WaitForTicketOptions = {}): Promise<CaptchaTicket> {
    if (this.isDestroyed) return Promise.reject(this.destroyedError());
    const existing = this.ticket;
    if (existing) return Promise.resolve(existing);
    if (options.signal?.aborted) return Promise.reject(new SliderCaptchaError("ABORTED", "Waiting for a ticket was aborted"));

    return new Promise<CaptchaTicket>((resolve, reject) => {
      const signal = options.signal;
      const cleanup = (): void => signal?.removeEventListener("abort", onAbort);
      const waiter: TicketWaiter = {
        resolve: (ticket) => {
          cleanup();
          resolve(copyTicket(ticket));
        },
        reject: (error) => {
          cleanup();
          reject(error);
        },
      };
      const onAbort = (): void => {
        this.waiters.delete(waiter);
        cleanup();
        reject(new SliderCaptchaError("ABORTED", "Waiting for a ticket was aborted"));
      };
      signal?.addEventListener("abort", onAbort, { once: true });
      this.waiters.add(waiter);
    });
  }

  destroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.generation += 1;
    this.activeController?.abort();
    this.activeController = null;
    this.clearRetryTimer();
    this.clearSuccessTimer();
    if (this.tickTimer !== null) {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.domListeners.abort();
    this.drag = null;
    this.current = null;
    this.currentTicket = null;
    const error = this.destroyedError();
    for (const waiter of [...this.waiters]) waiter.reject(error);
    this.waiters.clear();
    this.setState("destroyed");
    this.element.remove();
  }

  cancel(): void {
    if (this.isDestroyed) return;
    if (this._state === "success") return;
    if (this._state === "verifying") {
      this.activeController?.abort();
      void this.refresh().catch(() => undefined);
      return;
    }
    if (this.drag) {
      this.releaseCapture(this.drag.pointerId);
      this.drag = null;
    }
    if (this._state === "dragging") {
      this.setProgress(0);
      this.setState("idle");
      this.setStatus(this.messages.dragHint, "neutral");
    }
  }

  private applyMessages(): void {
    this.els.card.setAttribute("aria-label", this.messages.widgetLabel);
    this.els.kicker.textContent = this.messages.widgetLabel;
    this.els.title.textContent = this.messages.title;
    this.els.refresh.setAttribute("aria-label", this.messages.refreshLabel);
    this.els.refresh.title = this.messages.refreshLabel;
    this.els.background.alt = this.messages.backgroundAlt;
    this.els.piece.alt = this.messages.pieceAlt;
    this.els.trackLabel.textContent = this.messages.dragHint;
    this.els.thumb.setAttribute("aria-label", this.messages.sliderLabel);
    this.els.thumb.setAttribute("aria-valuetext", this.messages.dragValue(0));
  }

  private bindEvents(): void {
    const signal = this.domListeners.signal;
    this.els.refresh.addEventListener("click", () => void this.refresh().catch(() => undefined), { signal });
    this.els.thumb.addEventListener("pointerdown", (event) => this.onPointerDown(event), { signal });
    this.els.thumb.addEventListener("pointermove", (event) => this.onPointerMove(event), { signal });
    this.els.thumb.addEventListener("pointerup", (event) => this.onPointerUp(event), { signal });
    this.els.thumb.addEventListener("pointercancel", (event) => this.onPointerCancel(event), { signal });
    this.els.thumb.addEventListener("keydown", (event) => this.onKeyDown(event), { signal });
  }

  private resetForLoading(): void {
    this.els.veilText.textContent = this.messages.loading;
    this.els.ttl.textContent = "";
    this.els.background.removeAttribute("src");
    this.els.piece.removeAttribute("src");
    this.els.piece.style.width = "0px";
    this.els.piece.style.height = "0px";
    this.els.piece.style.left = "0px";
    this.els.piece.style.top = "0px";
    this.els.thumb.style.transform = "translate3d(0, 0, 0)";
    this.els.fill.style.width = `${this.els.thumb.offsetWidth / 2}px`;
    this.els.thumb.setAttribute("aria-valuenow", "0");
    this.els.thumb.setAttribute("aria-valuetext", this.messages.dragValue(0));
  }

  private async loadImages(data: ChallengePayload): Promise<void> {
    this.els.background.src = data.background;
    this.els.piece.src = data.piece;
    try {
      const decode = (image: HTMLImageElement): Promise<void> =>
        typeof image.decode === "function" ? image.decode() : Promise.resolve();
      await Promise.all([decode(this.els.background), decode(this.els.piece)]);
    } catch (error) {
      throw new SliderCaptchaError("INVALID_RESPONSE", "Challenge images could not be decoded", { cause: error });
    }
  }

  private setState(next: CaptchaState): void {
    this._state = next;
    this.els.card.dataset.state = next;
    this.els.stage.dataset.state = next;
    this.els.stage.setAttribute("aria-busy", String(next === "loading" || next === "verifying"));
    const interactive = next === "idle" || next === "dragging";
    this.els.thumb.disabled = !interactive;
    this.els.thumb.setAttribute("aria-disabled", String(!interactive));
    this.els.thumb.classList.toggle("dragging", next === "dragging");
    this.els.thumb.classList.toggle("verifying", next === "verifying");
    this.els.thumb.classList.toggle("success", next === "success");
    this.els.thumb.classList.toggle("error", next === "error");
    this.els.refresh.disabled = next === "loading" || next === "destroyed";
    this.invoke(() => this.options.onStateChange?.(next));
  }

  private setStatus(message: string, tone: "neutral" | "info" | "success" | "error"): void {
    this.els.status.dataset.tone = tone;
    this.els.statusText.textContent = message;
  }

  private get maxThumbTravel(): number {
    return Math.max(1, this.els.track.clientWidth - this.els.thumb.offsetWidth);
  }

  private renderProgress(progress?: number): void {
    const current = this.current;
    if (!current) return;
    const p = clamp(progress ?? current.progressBps / BPS_SCALE, 0, 1);
    const { data } = current;
    const scale = this.els.stage.clientWidth / data.canvas.width;
    const logicalTravel = data.canvas.width - data.pieceBox.width;
    this.els.piece.style.width = `${data.pieceBox.width * scale}px`;
    this.els.piece.style.height = `${data.pieceBox.height * scale}px`;
    this.els.piece.style.top = `${data.pieceBox.top * scale}px`;
    this.els.piece.style.left = `${p * logicalTravel * scale}px`;
    const thumbTravel = p * this.maxThumbTravel;
    this.els.thumb.style.transform = `translate3d(${thumbTravel}px, 0, 0)`;
    this.els.fill.style.width = `${this.els.thumb.offsetWidth / 2 + thumbTravel}px`;
    const percent = Math.round(p * 100);
    this.els.thumb.setAttribute("aria-valuenow", String(percent));
    this.els.thumb.setAttribute("aria-valuetext", this.messages.dragValue(percent));
  }

  private setProgress(progressBps: number): void {
    if (!this.current) return;
    this.current.progressBps = clamp(Math.round(progressBps), 0, BPS_SCALE);
    this.renderProgress(this.current.progressBps / BPS_SCALE);
  }

  private addTrailPoint(elapsedMs: number, target: DragState | null): void {
    if (!target || !this.current) return;
    const point = {
      p: this.current.progressBps,
      t: clamp(Math.round(elapsedMs), 0, MAX_DURATION_MS),
    };
    const previous = target.trail[target.trail.length - 1];
    if (previous && previous.p === point.p && previous.t === point.t) return;
    if (target.trail.length >= 79) target.trail[target.trail.length - 1] = point;
    else target.trail.push(point);
  }

  private onPointerDown(event: PointerEvent): void {
    if (this._state !== "idle" || !this.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    this.drag = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startedAt: performance.now(),
      lastSampleAt: -100,
      trail: [{ p: 0, t: 0 }],
    };
    this.keyboardStartedAt = null;
    try {
      this.els.thumb.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events and older engines may not expose pointer capture.
    }
    this.setState("dragging");
    this.setStatus(this.messages.dragging, "info");
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId || !this.current) return;
    event.preventDefault();
    const distance = clamp(event.clientX - this.drag.startClientX, 0, this.maxThumbTravel);
    this.setProgress((distance / this.maxThumbTravel) * BPS_SCALE);
    const elapsed = performance.now() - this.drag.startedAt;
    if (elapsed - this.drag.lastSampleAt >= 18) {
      this.addTrailPoint(elapsed, this.drag);
      this.drag.lastSampleAt = elapsed;
    }
  }

  private onPointerUp(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId || !this.current) return;
    const finished = this.drag;
    this.drag = null;
    this.releaseCapture(event.pointerId);
    const durationMs = clamp(Math.round(performance.now() - finished.startedAt), 0, MAX_DURATION_MS);
    if (this.current.progressBps === 0) {
      this.setState("idle");
      this.setStatus(this.messages.dragHint, "neutral");
      return;
    }
    this.addTrailPoint(durationMs, finished);
    void this.verifyCurrent(durationMs, finished.trail);
  }

  private onPointerCancel(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.drag = null;
    this.releaseCapture(event.pointerId);
    this.setProgress(0);
    this.setState("idle");
    this.setStatus(this.messages.dragHint, "neutral");
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this._state !== "idle" || !this.current) return;
    let next = this.current.progressBps;
    if (event.key === "ArrowRight") next += event.shiftKey ? 500 : 100;
    else if (event.key === "ArrowLeft") next -= event.shiftKey ? 500 : 100;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = BPS_SCALE;
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (this.current.progressBps > 0) {
        const durationMs = this.keyboardStartedAt === null
          ? undefined
          : clamp(Math.round(performance.now() - this.keyboardStartedAt), 0, MAX_DURATION_MS);
        void this.verifyCurrent(durationMs);
      }
      return;
    } else return;
    event.preventDefault();
    if (this.keyboardStartedAt === null) this.keyboardStartedAt = performance.now();
    this.setProgress(next);
    this.setStatus(this.messages.dragging, "info");
  }

  private releaseCapture(pointerId: number): void {
    try {
      if (this.els.thumb.hasPointerCapture(pointerId)) this.els.thumb.releasePointerCapture(pointerId);
    } catch {
      // Ignore engines without pointer capture support.
    }
  }

  private async verifyCurrent(
    durationMs?: number,
    trail?: Array<{ p: number; t: number }>,
  ): Promise<void> {
    if ((this._state !== "idle" && this._state !== "dragging") || !this.current) return;
    const active = this.current;
    const generation = this.generation;
    const controller = new AbortController();
    this.activeController?.abort();
    this.activeController = controller;
    this.setState("verifying");
    this.setStatus(this.messages.verifying, "info");
    const input: VerifyPayload = {
      challengeId: active.data.challengeId,
      progressBps: active.progressBps,
    };
    if (durationMs !== undefined) input.durationMs = durationMs;
    if (trail !== undefined) input.trail = trail;

    try {
      const result = await this.client.verify(input, controller.signal);
      if (!this.isCurrent(generation, controller) || this.current !== active) return;
      if (!result.success) {
        this.handleRejected(generation);
        return;
      }
      const ticket: CaptchaTicket = {
        ticket: result.ticket,
        expiresInMs: result.expiresInMs,
        challengeId: active.data.challengeId,
      };
      this.currentTicket = ticket;
      this.ticketExpiresAt = Date.now() + result.expiresInMs;
      this.setState("success");
      this.setStatus(this.messages.successTimed(durationMs ?? 0), "success");
      this.updateTtl();
      this.successTimer = window.setTimeout(() => {
        this.successTimer = null;
        this.deliverCurrentSuccess();
      }, SUCCESS_HOLD_MS);
    } catch (error) {
      if (!this.isCurrent(generation, controller)) return;
      const normalized = this.normalizeError(error, "NETWORK_ERROR");
      const text = this.errorText(normalized, true);
      this.setState("error");
      this.els.veilText.textContent = text;
      this.setStatus(text, "error");
      this.els.ttl.textContent = "";
      this.invoke(() => this.options.onError?.(normalized));
    }
  }

  private handleRejected(generation: number): void {
    const autoRefresh = this.options.autoRefreshOnFailure ?? true;
    this.setState("error");
    this.els.veilText.textContent = autoRefresh ? this.messages.retrying : this.messages.rejected;
    this.setStatus(this.messages.rejected, "error");
    this.els.ttl.textContent = "";
    this.invoke(() => this.options.onFailure?.());
    if (autoRefresh) this.scheduleRefresh(generation);
  }

  private handleExpired(generation: number): void {
    if (this.drag) {
      this.releaseCapture(this.drag.pointerId);
      this.drag = null;
    }
    this.current = null;
    this.setState("error");
    this.els.veilText.textContent = this.messages.expired;
    this.setStatus(this.messages.expired, "error");
    this.els.ttl.textContent = "";
    this.invoke(() => this.options.onFailure?.());
    if (this.options.autoRefreshOnFailure ?? true) this.scheduleRefresh(generation);
  }

  private scheduleRefresh(generation: number): void {
    this.clearRetryTimer();
    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      if (!this.isDestroyed && this.generation === generation) {
        void this.refresh().catch(() => undefined);
      }
    }, RETRY_DELAY_MS);
  }

  private updateTtl(): void {
    if (this.isDestroyed) return;
    if (this._state === "success") {
      const remainingTicket = this.ticketExpiresAt - Date.now();
      if (remainingTicket > 0) {
        this.els.ttl.textContent = this.messages.expiresIn(Math.ceil(remainingTicket / 1000));
      } else if (this.currentTicket) {
        this.currentTicket = null;
        const error = new SliderCaptchaError("TICKET_EXPIRED", "The verification ticket expired");
        this.setState("error");
        this.els.veilText.textContent = this.messages.ticketExpired;
        this.setStatus(this.messages.ticketExpired, "error");
        this.els.ttl.textContent = "";
        this.invoke(() => this.options.onError?.(error));
      }
      return;
    }
    if (!this.current || (this._state !== "idle" && this._state !== "dragging")) return;
    const remaining = this.current.expiresAt - Date.now();
    if (remaining <= 0) {
      this.handleExpired(this.generation);
      return;
    }
    this.els.ttl.textContent = this.messages.expiresIn(Math.ceil(remaining / 1000));
  }

  private errorText(error: SliderCaptchaError, verifying: boolean): string {
    if (error.code === "RATE_LIMITED") return this.messages.rateLimited;
    return verifying ? this.messages.verifyError : this.messages.loadError;
  }

  private normalizeError(error: unknown, fallback: "NETWORK_ERROR" | "INVALID_RESPONSE"): SliderCaptchaError {
    if (error instanceof SliderCaptchaError) return error;
    return new SliderCaptchaError(fallback, "Unexpected captcha SDK error", { cause: error });
  }

  private isCurrent(generation: number, controller: AbortController): boolean {
    return !this.isDestroyed && this.generation === generation && !controller.signal.aborted;
  }

  private clearRetryTimer(): void {
    if (this.retryTimer !== null) {
      window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  private clearSuccessTimer(): void {
    if (this.successTimer !== null) {
      window.clearTimeout(this.successTimer);
      this.successTimer = null;
    }
  }

  /** A manual refresh during the success animation should still deliver an issued ticket. */
  private deliverPendingSuccess(): void {
    if (this.successTimer === null) return;
    this.clearSuccessTimer();
    this.deliverCurrentSuccess();
  }

  private deliverCurrentSuccess(): void {
    const ticket = this.currentTicket;
    if (!ticket) return;
    for (const waiter of [...this.waiters]) {
      this.waiters.delete(waiter);
      waiter.resolve(ticket);
    }
    this.invoke(() => this.options.onSuccess?.(copyTicket(ticket)));
  }

  private destroyedError(): SliderCaptchaError {
    return new SliderCaptchaError("DESTROYED", "This captcha instance was destroyed");
  }

  private invoke(callback: () => void): void {
    try {
      callback();
    } catch (error) {
      console.error("[SliderCaptcha] callback threw an error", error);
    }
  }
}
