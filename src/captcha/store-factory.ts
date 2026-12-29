import type { AppConfig } from "../config.js";
import { MemoryCaptchaStore } from "./memory-store.js";
import { RedisCaptchaStore } from "./redis-store.js";
import type { CaptchaStore } from "./types.js";

export async function createCaptchaStore(config: AppConfig): Promise<CaptchaStore> {
  if (config.store === "redis") {
    return RedisCaptchaStore.connect(config.redisUrl);
  }
  return new MemoryCaptchaStore();
}
