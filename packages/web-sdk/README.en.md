# @node-slider-captcha/web-sdk

[简体中文](README.md) | **English**

The framework-agnostic native JavaScript/TypeScript SDK and the shared foundation for the Vue, Angular, Svelte, Solid, and Web Components adapters.

## Usage

```ts
import { createSliderCaptcha } from "@node-slider-captcha/web-sdk";

const captcha = createSliderCaptcha(); // Defaults to zh-CN

const unsubscribe = captcha.subscribe((state) => {
  button.disabled = state !== "ready";
  button.textContent = state === "preparing" ? "Preparing component" : "Continue";
});

button.addEventListener("click", async () => {
  const ticket = await captcha.open();
  if (!ticket) return;
  await fetch("/api/protected-action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ captchaTicket: ticket }),
  });
});

// When the page is destroyed
captcha.destroy();
```

`createSliderCaptcha(config)` immediately prepares a challenge in the background and creates its own Shadow DOM dialog; no container needs to be rendered in advance.

## Controller API

```ts
interface SliderCaptchaController {
  readonly state: SliderCaptchaState;
  open(): Promise<string | null>;
  cancel(): void;
  reset(): void;
  subscribe(listener: (state: SliderCaptchaState) => void): () => void;
  destroy(): void;
}
```

- `open()`: opens the dialog. After successful verification, waits about 1.2 seconds to show success feedback, then returns a one-time ticket string. Cancellation or reset returns `null`.
- `cancel()`: closes the dialog. An unsubmitted challenge remains available for the next open.
- `reset()`: discards the current challenge and prepares a new one in the background.
- `subscribe()`: immediately receives the current state and then every state change; returns an unsubscribe function.
- `destroy()`: removes the dialog, timers, event listeners, and background instance.

States: `preparing / ready / opening / presenting / verifying / success / error`.

## Configuration

`baseUrl?`, `locale?`, `messages?`, `requestInit?`, `fetch?`. Private self-hosting does not require an AppID, and `baseUrl` can be omitted for same-origin operation.

## Backend endpoints and data structures

The business frontend does not call challenge and verification endpoints manually; the SDK does so automatically:

- `POST /api/captcha/slider`: creates a challenge with an empty request body and returns `SliderChallengeResponse`.
- `POST /api/captcha/slider/verify`: submits `VerifyCaptchaRequest` and returns a one-time `ticket` on success.

```ts
interface SliderChallengeResponse {
  challengeId: string;
  background: string;
  piece: string;
  canvas: { width: number; height: number };
  pieceBox: { width: number; height: number; top: number };
  expiresInMs: number;
}

interface VerifyCaptchaRequest {
  challengeId: string;
  progressBps: number; // 0-10000
  durationMs?: number;
  trail?: Array<{ p: number; t: number }>;
}

type VerifyResult =
  | { success: true; ticket: string; expiresInMs: number }
  | { success: false; code: "CAPTCHA_REJECTED" };
```

After receiving the ticket from `open()`, the business frontend submits it only to its own backend:

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // Define all other fields in the business project
}
```

The business backend then calls the CAPTCHA service:

```http
POST /api/captcha/tickets/consume
X-Captcha-Service-Key: <CAPTCHA_SERVICE_KEY>
Content-Type: application/json

{"ticket":"<captchaTicket>"}
```

```ts
type ConsumeTicketResponse =
  | { ok: true }
  | { ok: false; code: "TICKET_REJECTED" };
```

Only when the business backend receives `ok: true` may it perform the protected action. See [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md) and [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md) for complete structures, error codes, and call order.

## Internationalization (i18n)

`locale` is optional and defaults to `zh-CN`; `zh-CN` and `en` are built in.

```ts
const captcha = createSliderCaptcha({ locale: "en" });

const branded = createSliderCaptcha({
  locale: "zh-CN",
  messages: {
    title: "请完成安全验证",
    dragHint: "拖动拼图，让缺口完整显示",
  },
});
```

`messages` supports partial overrides. To add another language, import `SliderCaptchaMessages` from this package, supply every field, and pass the object through `messages` without setting an unsupported `locale`. Fields cover the title, dialog and close-button labels, loading/dragging/verification/success/failure/rate-limit messages, duration and countdown formats, image alternative text, and accessible slider copy. Missing fields fall back to `zh-CN`. `locale` is fixed when the instance is created and cannot be hot-switched at runtime; to change languages, destroy the old instance and create another with the new configuration.

If a project needs to merge a message object before use, call `resolveMessages(locale?, overrides?)` exported by this package. It returns the complete merged `SliderCaptchaMessages`. See the “Internationalization (i18n)” section of the repository root [README.en.md](../../README.en.md#internationalization-i18n) for the complete field table and custom-language example.

## Build and delivery

Provides ESM, CommonJS, source maps, and TypeScript types, without globals or a direct `<script>` include.
