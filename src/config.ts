export type StoreKind = "memory" | "redis";

export interface AppConfig {
  host: string;
  port: number;
  logLevel: string;
  captchaTtlSeconds: number;
  ticketTtlSeconds: number;
  tolerancePx: number;
  store: StoreKind;
  redisUrl: string;
  assetsDir: string;
  serviceKey: string;
  ticketScope: string;
  serveWeb: boolean;
}

function integerFromEnv(
  env: NodeJS.ProcessEnv,
  name: string,
  fallback: number,
  min: number,
  max: number,
): number {
  const raw = env[name];
  if (raw === undefined || raw === "") return fallback;
  if (!/^\d+$/.test(raw)) throw new Error(`${name} must be an integer`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be between ${min} and ${max}`);
  }
  return value;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const storeRaw = env.CAPTCHA_STORE ?? "memory";
  if (storeRaw !== "memory" && storeRaw !== "redis") {
    throw new Error("CAPTCHA_STORE must be either memory or redis");
  }
  const serviceKey = env.CAPTCHA_SERVICE_KEY || "local-dev-service-key";
  const ticketScope = env.CAPTCHA_TICKET_SCOPE || "demo:action";
  if (env.SERVE_WEB !== undefined && env.SERVE_WEB !== "true" && env.SERVE_WEB !== "false") {
    throw new Error("SERVE_WEB must be true or false");
  }
  if (!/^[A-Za-z0-9:_-]{3,64}$/.test(ticketScope)) {
    throw new Error("CAPTCHA_TICKET_SCOPE must contain 3-64 letters, digits, colon, underscore or hyphen");
  }

  return {
    host: env.HOST ?? "127.0.0.1",
    port: integerFromEnv(env, "PORT", 3000, 1, 65_535),
    logLevel: env.LOG_LEVEL ?? "info",
    captchaTtlSeconds: integerFromEnv(env, "CAPTCHA_TTL_SECONDS", 90, 15, 600),
    ticketTtlSeconds: integerFromEnv(env, "TICKET_TTL_SECONDS", 60, 5, 300),
    tolerancePx: integerFromEnv(env, "CAPTCHA_TOLERANCE_PX", 4, 1, 12),
    store: storeRaw,
    redisUrl: env.REDIS_URL ?? "redis://127.0.0.1:6379",
    assetsDir: env.CAPTCHA_ASSETS_DIR ?? "assets/backgrounds",
    serviceKey,
    ticketScope,
    serveWeb: env.SERVE_WEB !== "false",
  };
}
