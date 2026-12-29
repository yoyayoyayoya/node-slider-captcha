export type SliderCaptchaErrorCode =
  | "INVALID_CONTAINER"
  | "INVALID_RESPONSE"
  | "NETWORK_ERROR"
  | "HTTP_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "TICKET_EXPIRED"
  | "ABORTED"
  | "DESTROYED";

export class SliderCaptchaError extends Error {
  readonly code: SliderCaptchaErrorCode;
  readonly status: number | undefined;
  readonly cause: unknown;

  constructor(
    code: SliderCaptchaErrorCode,
    message: string,
    details: { status?: number; cause?: unknown } = {},
  ) {
    super(message);
    this.name = "SliderCaptchaError";
    this.code = code;
    this.status = details.status;
    this.cause = details.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
