import type { CaptchaStore, SliderChallengeRecord, TicketRecord } from "./types.js";

interface Entry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Single-process store. consume* deletes before returning, which makes one-time use
 * atomic on Node's single-threaded event loop. Use Redis when running >1 instance.
 */
export class MemoryCaptchaStore implements CaptchaStore {
  private readonly challenges = new Map<string, Entry<SliderChallengeRecord>>();
  private readonly tickets = new Map<string, Entry<TicketRecord>>();
  private readonly sweeper: NodeJS.Timeout;

  constructor(private readonly now: () => number = Date.now) {
    this.sweeper = setInterval(() => this.sweep(), 30_000);
    this.sweeper.unref();
  }

  async saveChallenge(id: string, record: SliderChallengeRecord, _ttlMs: number): Promise<void> {
    this.challenges.set(id, { value: record, expiresAt: record.expiresAt });
  }

  async consumeChallenge(id: string): Promise<SliderChallengeRecord | null> {
    const entry = this.challenges.get(id);
    this.challenges.delete(id);
    if (!entry || entry.expiresAt <= this.now()) return null;
    return entry.value;
  }

  async saveTicket(ticket: string, record: TicketRecord, _ttlMs: number): Promise<void> {
    this.tickets.set(ticket, { value: record, expiresAt: record.expiresAt });
  }

  async consumeTicket(ticket: string): Promise<TicketRecord | null> {
    const entry = this.tickets.get(ticket);
    this.tickets.delete(ticket);
    if (!entry || entry.expiresAt <= this.now()) return null;
    return entry.value;
  }

  async close(): Promise<void> {
    clearInterval(this.sweeper);
    this.challenges.clear();
    this.tickets.clear();
  }

  private sweep(): void {
    const now = this.now();
    for (const [key, entry] of this.challenges) {
      if (entry.expiresAt <= now) this.challenges.delete(key);
    }
    for (const [key, entry] of this.tickets) {
      if (entry.expiresAt <= now) this.tickets.delete(key);
    }
  }
}
