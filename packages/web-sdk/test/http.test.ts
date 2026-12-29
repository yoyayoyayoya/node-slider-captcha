import assert from "node:assert/strict";
import test from "node:test";
import { SliderCaptchaError } from "../src/errors.js";
import {
  CaptchaHttpClient,
  isChallengePayload,
  isVerifyResponse,
  joinEndpoint,
  type ChallengePayload,
} from "../src/http.js";
import { resolveMessages } from "../src/messages.js";

const challenge: ChallengePayload = {
  challengeId: "challenge_ABCDEFGH12345678",
  background: "data:image/webp;base64,UklGRg==",
  piece: "data:image/png;base64,iVBORw==",
  canvas: { width: 320, height: 200 },
  pieceBox: { width: 60, height: 60, top: 40 },
  expiresInMs: 90_000,
};

test("endpoint joining supports same-origin and explicit origins", () => {
  assert.equal(joinEndpoint("", "/api/captcha/slider"), "/api/captcha/slider");
  assert.equal(joinEndpoint("https://api.example.com/", "/api/captcha/slider"), "https://api.example.com/api/captcha/slider");
  assert.equal(joinEndpoint("https://api.example.com/v1", "challenge"), "https://api.example.com/v1/challenge");
  assert.equal(joinEndpoint("https://ignored.example", "https://captcha.example/new"), "https://captcha.example/new");
});

test("challenge validation rejects missing fields, unsafe image URLs, and impossible geometry", () => {
  assert.equal(isChallengePayload(challenge), true);
  assert.equal(isChallengePayload({ ...challenge, challengeId: "short" }), false);
  assert.equal(isChallengePayload({ ...challenge, background: "javascript:alert(1)" }), false);
  assert.equal(isChallengePayload({ ...challenge, piece: "data:image/svg+xml;base64,PHN2Zz4=" }), false);
  assert.equal(isChallengePayload({ ...challenge, canvas: { width: 0, height: 200 } }), false);
  assert.equal(isChallengePayload({ ...challenge, pieceBox: { width: 400, height: 60, top: 40 } }), false);
  assert.equal(isChallengePayload({ ...challenge, pieceBox: { width: 60, height: 60, top: 160 } }), false);
  assert.equal(isChallengePayload({ ...challenge, expiresInMs: -1 }), false);
});

test("verification response validation distinguishes tickets from rejection", () => {
  assert.equal(isVerifyResponse({ success: true, ticket: "ticket_ABCDEFGH1234567890", expiresInMs: 60_000 }), true);
  assert.equal(isVerifyResponse({ success: true, ticket: "short", expiresInMs: 60_000 }), false);
  assert.equal(isVerifyResponse({ success: true, ticket: "ticket_ABCDEFGH1234567890", expiresInMs: 0 }), false);
  assert.equal(isVerifyResponse({ success: false, code: "CAPTCHA_REJECTED" }), true);
  assert.equal(isVerifyResponse({ success: false }), false);
  assert.equal(isVerifyResponse("not-an-object"), false);
});

test("HTTP transport sends JS module requests without the empty-body JSON pitfall", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const client = new CaptchaHttpClient({
    baseUrl: "https://api.example.com",
    challengePath: "/captcha/new",
    verifyPath: "/captcha/check",
    requestInit: { credentials: "include", headers: { "X-Tenant": "demo", "Content-Type": "application/json" } },
    fetchImpl: async (url, init = {}) => {
      calls.push({ url, init });
      if (url.endsWith("/check")) {
        return new Response(JSON.stringify({ success: true, ticket: "ticket_ABCDEFGH1234567890", expiresInMs: 60_000 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify(challenge), { status: 200, headers: { "Content-Type": "application/json" } });
    },
  });
  const controller = new AbortController();

  assert.deepEqual(await client.createChallenge(controller.signal), challenge);
  const issueCall = calls[0]!;
  assert.equal(issueCall.url, "https://api.example.com/captcha/new");
  assert.equal(issueCall.init.method, "POST");
  assert.equal(issueCall.init.credentials, "include");
  assert.equal(issueCall.init.signal, controller.signal);
  const issueHeaders = new Headers(issueCall.init.headers);
  assert.equal(issueHeaders.get("X-Tenant"), "demo");
  assert.equal(issueHeaders.get("Accept"), "application/json");
  assert.equal(issueHeaders.get("Content-Type"), null);

  const result = await client.verify({ challengeId: challenge.challengeId, progressBps: 6200 }, controller.signal);
  assert.equal(result.success, true);
  const verifyCall = calls[1]!;
  assert.equal(verifyCall.url, "https://api.example.com/captcha/check");
  const verifyHeaders = new Headers(verifyCall.init.headers);
  assert.equal(verifyHeaders.get("Content-Type"), "application/json");
  assert.equal(verifyHeaders.get("X-Tenant"), "demo");
  assert.deepEqual(JSON.parse(String(verifyCall.init.body)), { challengeId: challenge.challengeId, progressBps: 6200 });
});

test("transport maps network, rate-limit, server, protocol, and invalid JSON failures", async () => {
  const make = (fetchImpl: ConstructorParameters<typeof CaptchaHttpClient>[0]["fetchImpl"]) =>
    new CaptchaHttpClient({ baseUrl: "", challengePath: "/issue", verifyPath: "/verify", fetchImpl });

  await assert.rejects(make(async () => { throw new TypeError("offline"); }).createChallenge(new AbortController().signal), (error: unknown) => {
    return error instanceof SliderCaptchaError && error.code === "NETWORK_ERROR";
  });
  await assert.rejects(make(async () => new Response("{}", { status: 429 })).createChallenge(new AbortController().signal), (error: unknown) => {
    return error instanceof SliderCaptchaError && error.code === "RATE_LIMITED" && error.status === 429;
  });
  await assert.rejects(make(async () => new Response("{}", { status: 503 })).createChallenge(new AbortController().signal), (error: unknown) => {
    return error instanceof SliderCaptchaError && error.code === "SERVER_ERROR" && error.status === 503;
  });
  await assert.rejects(make(async () => new Response("not json", { status: 200 })).createChallenge(new AbortController().signal), (error: unknown) => {
    return error instanceof SliderCaptchaError && error.code === "INVALID_RESPONSE";
  });
  await assert.rejects(make(async () => new Response(JSON.stringify({ success: true }), { status: 200 })).createChallenge(new AbortController().signal), (error: unknown) => {
    return error instanceof SliderCaptchaError && error.code === "INVALID_RESPONSE";
  });
});

test("messages support English and per-instance overrides", () => {
  assert.match(resolveMessages("zh-CN").expiresIn(30), /30 秒/);
  assert.equal(resolveMessages("zh-CN").dialogLabel, "安全验证");
  assert.equal(resolveMessages("zh-CN").closeLabel, "关闭验证");
  assert.equal(resolveMessages("en").dialogLabel, "Security verification");
  const custom = resolveMessages("en", {
    title: "Human check",
    dialogLabel: "Human check dialog",
    closeLabel: "Dismiss human check",
    dragValue: (value) => `${value} percent`,
  });
  assert.equal(custom.title, "Human check");
  assert.equal(custom.dialogLabel, "Human check dialog");
  assert.equal(custom.closeLabel, "Dismiss human check");
  assert.equal(custom.dragHint, "Drag the slider to the right to fill the gap");
  assert.equal(custom.expiresIn(12), "Expires in 12s");
  assert.equal(custom.dragValue(42), "42 percent");
});
