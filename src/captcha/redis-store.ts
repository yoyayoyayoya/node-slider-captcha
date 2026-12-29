import { createClient } from "redis";
import type { CaptchaStore, SliderChallengeRecord, TicketRecord } from "./types.js";

/** Optional shared store for multiple Node processes. Requires Redis 6.2+ for GETDEL. */
export class RedisCaptchaStore implements CaptchaStore {
  private readonly client: ReturnType<typeof createClient>;

  private constructor(
    url: string,
    private readonly prefix: string,
  ) {
    this.client = createClient({ url });
  }

  static async connect(url: string, prefix = "slider-captcha"): Promise<RedisCaptchaStore> {
    const store = new RedisCaptchaStore(url, prefix);
    await store.client.connect();
    return store;
  }

  async saveChallenge(id: string, record: SliderChallengeRecord, ttlMs: number): Promise<void> {
    await this.client.set(this.challengeKey(id), JSON.stringify(record), { PX: ttlMs });
  }

  async consumeChallenge(id: string): Promise<SliderChallengeRecord | null> {
    const raw = await this.client.getDel(this.challengeKey(id));
    return raw ? (JSON.parse(raw) as SliderChallengeRecord) : null;
  }

  async saveTicket(ticket: string, record: TicketRecord, ttlMs: number): Promise<void> {
    await this.client.set(this.ticketKey(ticket), JSON.stringify(record), { PX: ttlMs });
  }

  async consumeTicket(ticket: string): Promise<TicketRecord | null> {
    const raw = await this.client.getDel(this.ticketKey(ticket));
    return raw ? (JSON.parse(raw) as TicketRecord) : null;
  }

  async close(): Promise<void> {
    if (this.client.isOpen) await this.client.quit();
  }

  private challengeKey(id: string): string {
    return `${this.prefix}:challenge:${id}`;
  }

  private ticketKey(ticket: string): string {
    return `${this.prefix}:ticket:${ticket}`;
  }
}
