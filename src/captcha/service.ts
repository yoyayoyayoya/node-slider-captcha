import { secureRandom, type RandomSource } from "./random.js";
import type { ChallengeGenerator } from "./generator.js";
import type {
  CaptchaStore,
  SliderChallengeResponse,
  VerifyCaptchaInput,
  VerifyResult,
} from "./types.js";

const ID_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;
const REJECTED: VerifyResult = { success: false, code: "CAPTCHA_REJECTED" };

export interface CaptchaServiceOptions {
  captchaTtlMs: number;
  ticketTtlMs: number;
  ticketScope?: string;
  now?: () => number;
  random?: RandomSource;
}

export class CaptchaService {
  private readonly now: () => number;
  private readonly random: RandomSource;
  private readonly ticketScope: string;

  constructor(
    private readonly store: CaptchaStore,
    private readonly generator: ChallengeGenerator,
    private readonly options: CaptchaServiceOptions,
  ) {
    this.now = options.now ?? Date.now;
    this.random = options.random ?? secureRandom;
    this.ticketScope = options.ticketScope ?? "demo:action";
  }

  async issue(): Promise<SliderChallengeResponse> {
    const generated = await this.generator.generate({
      ttlMs: this.options.captchaTtlMs,
      now: this.now(),
    });
    await this.store.saveChallenge(generated.challengeId, generated.record, this.options.captchaTtlMs);
    return { ...generated.response, challengeId: generated.challengeId };
  }

  async verify(input: VerifyCaptchaInput): Promise<VerifyResult> {
    if (!ID_PATTERN.test(input.challengeId)) return REJECTED;
    if (!Number.isInteger(input.progressBps) || input.progressBps < 0 || input.progressBps > 10_000) {
      return REJECTED;
    }

    // Consume before comparing so even a wrong answer cannot be retried. This is
    // also the single atomic point that prevents concurrent replay.
    const challenge = await this.store.consumeChallenge(input.challengeId);
    if (!challenge || challenge.expiresAt <= this.now()) return REJECTED;

    const distance = Math.abs(input.progressBps - challenge.targetProgressBps);
    if (distance > challenge.toleranceBps) return REJECTED;

    const ticket = this.random.id(32);
    const expiresAt = this.now() + this.options.ticketTtlMs;
    await this.store.saveTicket(
      ticket,
      { scope: this.ticketScope, expiresAt },
      this.options.ticketTtlMs,
    );
    return { success: true, ticket, expiresInMs: this.options.ticketTtlMs };
  }

  async consumeTicket(ticket: string, scope = this.ticketScope): Promise<boolean> {
    if (!ID_PATTERN.test(ticket)) return false;
    const record = await this.store.consumeTicket(ticket);
    return Boolean(record && record.scope === scope && record.expiresAt > this.now());
  }
}
