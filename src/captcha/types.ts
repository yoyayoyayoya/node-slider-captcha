export interface SliderChallengeRecord {
  targetProgressBps: number;
  toleranceBps: number;
  canvasWidth: number;
  canvasHeight: number;
  pieceWidth: number;
  pieceHeight: number;
  pieceTop: number;
  issuedAt: number;
  expiresAt: number;
}

export interface TicketRecord {
  scope: string;
  expiresAt: number;
}

export interface CaptchaStore {
  saveChallenge(id: string, record: SliderChallengeRecord, ttlMs: number): Promise<void>;
  /** Atomically returns and removes a challenge. A challenge can be checked at most once. */
  consumeChallenge(id: string): Promise<SliderChallengeRecord | null>;
  saveTicket(ticket: string, record: TicketRecord, ttlMs: number): Promise<void>;
  /** Atomically returns and removes a ticket. */
  consumeTicket(ticket: string): Promise<TicketRecord | null>;
  close(): Promise<void>;
}

export interface TrailPoint {
  p: number;
  t: number;
}

export interface VerifyCaptchaInput {
  challengeId: string;
  progressBps: number;
  durationMs?: number;
  trail?: TrailPoint[];
}

export interface SliderChallengeResponse {
  challengeId: string;
  background: string;
  piece: string;
  canvas: { width: number; height: number };
  pieceBox: { width: number; height: number; top: number };
  expiresInMs: number;
}

export type VerifyResult =
  | { success: true; ticket: string; expiresInMs: number }
  | { success: false; code: "CAPTCHA_REJECTED" };
