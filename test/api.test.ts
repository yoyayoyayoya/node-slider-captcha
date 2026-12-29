import assert from "node:assert/strict";
import test from "node:test";
import { buildApp } from "../src/app.js";
import type { ChallengeGenerator, GenerateInput } from "../src/captcha/generator.js";
import { MemoryCaptchaStore } from "../src/captcha/memory-store.js";
import { secureRandom } from "../src/captcha/random.js";
import type { SliderChallengeRecord, SliderChallengeResponse } from "../src/captcha/types.js";
import type { AppConfig } from "../src/config.js";

const CHALLENGE_ID = "challenge_ABCDEFGH12345678";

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

const config: AppConfig = {
  host: "127.0.0.1",
  port: 3_000,
  logLevel: "silent",
  captchaTtlSeconds: 90,
  ticketTtlSeconds: 60,
  tolerancePx: 4,
  store: "memory",
  redisUrl: "redis://127.0.0.1:6379",
  assetsDir: "",
  serviceKey: "test-service-key",
  ticketScope: "demo:action",
  serveWeb: true,
};

test("HTTP flow issues, rejects replay, accepts once and consumes the ticket", async () => {
  const store = new MemoryCaptchaStore();
  const app = await buildApp({ config, store, generator: new StubGenerator() });

  const health = await app.inject({ method: "GET", url: "/healthz" });
  assert.equal(health.statusCode, 200);
  assert.deepEqual(health.json(), { status: "ok", store: "memory" });

  const issued = await app.inject({ method: "POST", url: "/api/captcha/slider" });
  assert.equal(issued.statusCode, 200);
  assert.equal(issued.headers["cache-control"], "no-store");
  const challenge = issued.json();
  assert.equal(challenge.challengeId, CHALLENGE_ID);
  assert.equal("targetProgressBps" in challenge, false);
  assert.equal("toleranceBps" in challenge, false);

  const wrong = await app.inject({
    method: "POST",
    url: "/api/captcha/slider/verify",
    payload: { challengeId: CHALLENGE_ID, progressBps: 5_500 },
  });
  assert.equal(wrong.statusCode, 200);
  assert.deepEqual(wrong.json(), { success: false, code: "CAPTCHA_REJECTED" });

  const replay = await app.inject({
    method: "POST",
    url: "/api/captcha/slider/verify",
    payload: { challengeId: CHALLENGE_ID, progressBps: 5_000 },
  });
  assert.deepEqual(replay.json(), { success: false, code: "CAPTCHA_REJECTED" });

  await app.inject({ method: "POST", url: "/api/captcha/slider" });
  const accepted = await app.inject({
    method: "POST",
    url: "/api/captcha/slider/verify",
    payload: {
      challengeId: CHALLENGE_ID,
      progressBps: 5_080,
      durationMs: 640,
      trail: [{ p: 0, t: 0 }, { p: 5_080, t: 640 }],
    },
  });
  assert.equal(accepted.statusCode, 200);
  const ticket = accepted.json().ticket as string;
  assert.match(ticket, /^[A-Za-z0-9_-]{40,50}$/);

  const action = await app.inject({ method: "POST", url: "/api/demo/action", payload: { ticket } });
  assert.equal(action.statusCode, 200);
  assert.deepEqual(action.json(), { success: true, action: "demo:action" });

  const repeatedAction = await app.inject({ method: "POST", url: "/api/demo/action", payload: { ticket } });
  assert.equal(repeatedAction.statusCode, 401);
  assert.equal(repeatedAction.json().code, "TICKET_REJECTED");

  await app.close();
});

test("invalid verification payloads receive a client error without consuming a challenge", async () => {
  const store = new MemoryCaptchaStore();
  const app = await buildApp({ config, store, generator: new StubGenerator() });
  await app.inject({ method: "POST", url: "/api/captcha/slider" });

  const invalid = await app.inject({
    method: "POST",
    url: "/api/captcha/slider/verify",
    payload: { challengeId: CHALLENGE_ID, progressBps: 10_001 },
  });
  assert.equal(invalid.statusCode, 400);

  const accepted = await app.inject({
    method: "POST",
    url: "/api/captcha/slider/verify",
    payload: { challengeId: CHALLENGE_ID, progressBps: 5_000 },
  });
  assert.equal(accepted.json().success, true);
  assert.equal(await store.consumeTicket("not-a-real-ticket-123456"), null);
  await app.close();
});

test("service-to-service ticket consumption requires the installation key and is single-use", async () => {
  const app = await buildApp({ config, store: new MemoryCaptchaStore(), generator: new StubGenerator() });
  await app.inject({ method: "POST", url: "/api/captcha/slider" });
  const verified = await app.inject({
    method: "POST",
    url: "/api/captcha/slider/verify",
    payload: { challengeId: CHALLENGE_ID, progressBps: 5_000 },
  });
  const ticket = verified.json().ticket as string;

  const missingKey = await app.inject({
    method: "POST",
    url: "/api/captcha/tickets/consume",
    payload: { ticket },
  });
  assert.equal(missingKey.statusCode, 401);
  assert.deepEqual(missingKey.json(), { ok: false, code: "UNAUTHORIZED" });

  const wrongKey = await app.inject({
    method: "POST",
    url: "/api/captcha/tickets/consume",
    headers: { "x-captcha-service-key": "wrong-service-key" },
    payload: { ticket },
  });
  assert.equal(wrongKey.statusCode, 401);

  // Authentication failures must not consume a valid ticket.
  const accepted = await app.inject({
    method: "POST",
    url: "/api/captcha/tickets/consume",
    headers: { "x-captcha-service-key": "test-service-key" },
    payload: { ticket },
  });
  assert.equal(accepted.statusCode, 200);
  assert.equal(accepted.headers["cache-control"], "no-store");
  assert.deepEqual(accepted.json(), { ok: true });

  const replayed = await app.inject({
    method: "POST",
    url: "/api/captcha/tickets/consume",
    headers: { "x-captcha-service-key": "test-service-key" },
    payload: { ticket },
  });
  assert.equal(replayed.statusCode, 200);
  assert.deepEqual(replayed.json(), { ok: false, code: "TICKET_REJECTED" });

  const invalidBody = await app.inject({
    method: "POST",
    url: "/api/captcha/tickets/consume",
    headers: { "x-captcha-service-key": "test-service-key" },
    payload: { ticket: "short" },
  });
  assert.equal(invalidBody.statusCode, 400);
  await app.close();
});
