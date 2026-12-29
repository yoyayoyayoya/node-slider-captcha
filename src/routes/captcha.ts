import { timingSafeEqual } from "node:crypto";
import type { FastifyInstance } from "fastify";
import type { CaptchaService } from "../captcha/service.js";
import type { VerifyCaptchaInput } from "../captcha/types.js";

const challengeIdSchema = {
  type: "string",
  minLength: 16,
  maxLength: 64,
  pattern: "^[A-Za-z0-9_-]+$",
} as const;

const trailPointSchema = {
  type: "object",
  additionalProperties: false,
  required: ["p", "t"],
  properties: {
    p: { type: "integer", minimum: 0, maximum: 10_000 },
    t: { type: "integer", minimum: 0, maximum: 300_000 },
  },
} as const;

export async function registerCaptchaRoutes(
  app: FastifyInstance,
  service: CaptchaService,
  options: { serviceKey: string; ticketScope: string },
): Promise<void> {
  app.post(
    "/api/captcha/slider",
    { config: { rateLimit: { max: 30, timeWindow: "1 minute" } } },
    async (_request, reply) => {
      reply.header("Cache-Control", "no-store");
      return service.issue();
    },
  );

  app.post<{ Body: VerifyCaptchaInput }>(
    "/api/captcha/slider/verify",
    {
      config: { rateLimit: { max: 12, timeWindow: "1 minute" } },
      schema: {
        body: {
          type: "object",
          additionalProperties: false,
          required: ["challengeId", "progressBps"],
          properties: {
            challengeId: challengeIdSchema,
            progressBps: { type: "integer", minimum: 0, maximum: 10_000 },
            durationMs: { type: "integer", minimum: 0, maximum: 300_000 },
            trail: { type: "array", maxItems: 80, items: trailPointSchema },
          },
        },
      },
    },
    async (request, reply) => {
      reply.header("Cache-Control", "no-store");
      return service.verify(request.body);
    },
  );

  app.post<{ Body: { ticket: string } }>(
    "/api/demo/action",
    {
      config: { rateLimit: { max: 30, timeWindow: "1 minute" } },
      schema: {
        body: {
          type: "object",
          additionalProperties: false,
          required: ["ticket"],
          properties: { ticket: challengeIdSchema },
        },
      },
    },
    async (request, reply) => {
      reply.header("Cache-Control", "no-store");
      const accepted = await service.consumeTicket(request.body.ticket, options.ticketScope);
      if (!accepted) {
        return reply.code(401).send({ success: false, code: "TICKET_REJECTED" });
      }
      return { success: true, action: "demo:action" };
    },
  );

  app.post<{ Body: { ticket: string } }>(
    "/api/captcha/tickets/consume",
    {
      config: { rateLimit: { max: 300, timeWindow: "1 minute" } },
      schema: {
        body: {
          type: "object",
          additionalProperties: false,
          required: ["ticket"],
          properties: { ticket: challengeIdSchema },
        },
      },
    },
    async (request, reply) => {
      reply.header("Cache-Control", "no-store");
      const provided = request.headers["x-captcha-service-key"];
      if (typeof provided !== "string" || !serviceKeysMatch(provided, options.serviceKey)) {
        return reply.code(401).send({ ok: false, code: "UNAUTHORIZED" });
      }
      const accepted = await service.consumeTicket(request.body.ticket, options.ticketScope);
      if (!accepted) return { ok: false, code: "TICKET_REJECTED" };
      return { ok: true };
    },
  );
}

function serviceKeysMatch(provided: string, expected: string): boolean {
  const providedBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  if (providedBytes.length !== expectedBytes.length) return false;
  return timingSafeEqual(providedBytes, expectedBytes);
}
