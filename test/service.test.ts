import assert from "node:assert/strict";
import test from "node:test";
import type { ChallengeGenerator, GenerateInput } from "../src/captcha/generator.js";
import { MemoryCaptchaStore } from "../src/captcha/memory-store.js";
import { CaptchaService } from "../src/captcha/service.js";
import type { SliderChallengeRecord, SliderChallengeResponse } from "../src/captcha/types.js";

const CHALLENGE_ID = "challenge_ABCDEFGH12345678";
const TICKET_ID = "ticket_ABCDEFGH1234567890";

class StubGenerator implements ChallengeGenerator {
  async generate({ ttlMs, now }: GenerateInput): Promise<{
    challengeId: string;
    record: SliderChallengeRecord;
    response: SliderChallengeResponse;
  }> {
    return {
      challengeId: CHALLENGE_ID,
      record: {
        targetProgressBps: 5_000,
        toleranceBps: 150,
        canvasWidth: 320,
        canvasHeight: 200,
        pieceWidth: 60,
        pieceHeight: 60,
        pieceTop: 40,
        issuedAt: now,
        expiresAt: now + ttlMs,
      },
      response: {
        challengeId: CHALLENGE_ID,
        background: "data:image/webp;base64,AA==",
        piece: "data:image/png;base64,AA==",
        canvas: { width: 320, height: 200 },
        pieceBox: { width: 60, height: 60, top: 40 },
        expiresInMs: ttlMs,
      },
    };
  }
}

function createHarness() {
  let now = 10_000;
  const store = new MemoryCaptchaStore(() => now);
  const service = new CaptchaService(store, new StubGenerator(), {
    captchaTtlMs: 90_000,
    ticketTtlMs: 60_000,
    now: () => now,
    random: { int: () => 0, id: () => TICKET_ID },
  });
  return {
    store,
    service,
    advance(ms: number) {
      now += ms;
    },
  };
}

test("a failed attempt consumes the challenge and cannot be retried", async () => {
  const { store, service } = createHarness();
  await service.issue();

  assert.deepEqual(await service.verify({ challengeId: CHALLENGE_ID, progressBps: 5_500 }), {
    success: false,
    code: "CAPTCHA_REJECTED",
  });
  assert.deepEqual(await service.verify({ challengeId: CHALLENGE_ID, progressBps: 5_000 }), {
    success: false,
    code: "CAPTCHA_REJECTED",
  });
  await store.close();
});

test("tolerance is inclusive and a successful ticket is scoped and single-use", async () => {
  const { store, service } = createHarness();
  await service.issue();

  const result = await service.verify({ challengeId: CHALLENGE_ID, progressBps: 5_150 });
  assert.equal(result.success, true);
  if (!result.success) return;
  assert.equal(result.ticket, TICKET_ID);
  assert.equal(await service.consumeTicket(result.ticket, "another:scope"), false);

  await service.issue();
  const second = await service.verify({ challengeId: CHALLENGE_ID, progressBps: 4_850 });
  assert.equal(second.success, true);
  if (!second.success) return;
  assert.equal(await service.consumeTicket(second.ticket), true);
  assert.equal(await service.consumeTicket(second.ticket), false);
  await store.close();
});

test("expired challenges and tickets are rejected", async () => {
  const { store, service, advance } = createHarness();
  await service.issue();
  advance(90_000);
  assert.equal((await service.verify({ challengeId: CHALLENGE_ID, progressBps: 5_000 })).success, false);

  await service.issue();
  const issued = await service.verify({ challengeId: CHALLENGE_ID, progressBps: 5_000 });
  assert.equal(issued.success, true);
  if (!issued.success) return;
  advance(60_000);
  assert.equal(await service.consumeTicket(issued.ticket), false);
  await store.close();
});
