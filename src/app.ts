import { fileURLToPath } from "node:url";
import fastifyRateLimit from "@fastify/rate-limit";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";
import { BackgroundPool } from "./captcha/background-pool.js";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  SliderImageGenerator,
  type ChallengeGenerator,
} from "./captcha/generator.js";
import { CaptchaService } from "./captcha/service.js";
import { createCaptchaStore } from "./captcha/store-factory.js";
import type { CaptchaStore } from "./captcha/types.js";
import type { AppConfig } from "./config.js";
import { registerCaptchaRoutes } from "./routes/captcha.js";

export interface BuildAppOptions {
  config: AppConfig;
  /** Injecting a store or generator is intended for tests and embedding. */
  store?: CaptchaStore;
  generator?: ChallengeGenerator;
}

export async function buildApp(options: BuildAppOptions): Promise<FastifyInstance> {
  const { config } = options;
  const logger = config.logLevel === "silent" ? false : { level: config.logLevel };
  const app = Fastify({ logger });
  const store = options.store ?? (await createCaptchaStore(config));

  let generator = options.generator;
  if (!generator) {
    const backgrounds = await BackgroundPool.create({
      assetsDir: config.assetsDir,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
    });
    generator = new SliderImageGenerator(backgrounds, config.tolerancePx);
  }

  const service = new CaptchaService(store, generator, {
    captchaTtlMs: config.captchaTtlSeconds * 1_000,
    ticketTtlMs: config.ticketTtlSeconds * 1_000,
    ticketScope: config.ticketScope,
  });

  app.addHook("onClose", async () => {
    await store.close();
  });

  await app.register(fastifyRateLimit, { global: false });
  if (config.serveWeb) {
    await app.register(fastifyStatic, {
      root: fileURLToPath(new URL("../public", import.meta.url)),
      prefix: "/",
    });
  }

  app.get("/healthz", async (_request, reply) => {
    reply.header("Cache-Control", "no-store");
    return { status: "ok", store: config.store };
  });

  await registerCaptchaRoutes(app, service, {
    serviceKey: config.serviceKey,
    ticketScope: config.ticketScope,
  });
  return app;
}
