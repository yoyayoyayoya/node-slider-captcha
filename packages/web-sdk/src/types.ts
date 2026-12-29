import type { SliderCaptchaError } from "./errors.js";

export type CaptchaState =
  | "loading"
  | "idle"
  | "dragging"
  | "verifying"
  | "success"
  | "error"
  | "destroyed";

export type CaptchaLocale = "zh-CN" | "en";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface CaptchaTicket {
  readonly ticket: string;
  readonly expiresInMs: number;
  readonly challengeId: string;
}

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

export interface SliderCaptchaOptions {
  /** Host element or a selector resolving to one. The SDK appends its widget inside it. */
  container: HTMLElement | string;
  /** Optional origin, for example https://api.example.com. Empty means same origin. */
  baseUrl?: string;
  challengePath?: string;
  verifyPath?: string;
  locale?: CaptchaLocale;
  /** Override individual strings or provide another language. */
  messages?: Partial<SliderCaptchaMessages>;
  /** Inject a fetch implementation for tests, tracing, or a custom transport. */
  fetch?: FetchLike;
  /** Extra fetch settings such as credentials or headers. Method and body remain SDK-controlled. */
  requestInit?: RequestInit;
  /** Automatically request a fresh challenge after a normal alignment failure. Default true. */
  autoRefreshOnFailure?: boolean;
  onSuccess?: (ticket: CaptchaTicket) => void;
  /** Called for a normal failed alignment or an expired challenge. */
  onFailure?: () => void;
  /** Called for transport, protocol, rate-limit, or expired-ticket errors. */
  onError?: (error: SliderCaptchaError) => void;
  onStateChange?: (state: CaptchaState) => void;
}

export interface WaitForTicketOptions {
  signal?: AbortSignal;
}

export interface SliderCaptchaInstance {
  readonly element: HTMLElement;
  readonly state: CaptchaState;
  readonly ticket: CaptchaTicket | null;
  /** Aborts any in-flight work and requests a new challenge. */
  refresh(): Promise<void>;
  /** Closes/cancels the current interaction. An unsubmitted challenge stays ready for reuse. */
  cancel(): void;
  /** Resolves with the current ticket or the next successful ticket. */
  waitForTicket(options?: WaitForTicketOptions): Promise<CaptchaTicket>;
  destroy(): void;
}
