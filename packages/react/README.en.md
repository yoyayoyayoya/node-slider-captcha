# @node-slider-captcha/react

[简体中文](README.md) | **English**

The React Hook SDK for Node Slider Captcha. It builds on the framework-agnostic Web SDK and provides background prewarming, its own SDK dialog, cancellation, reset, and a public state mapping.

## Features

- Configure once to get a dedicated Hook; no React Provider is needed.
- Private self-hosting does not require an AppID, SceneID, or vendor `captchaId`.
- A challenge is prepared in the background when the component renders, and the dialog appears when the user triggers it.
- The Hook returns a named object `{ open, cancel, reset, state }`.
- A successful `open()` returns an opaque one-time ticket directly.
- The SDK owns the dialog, overlay, close button, Escape handling, focus restoration, and style isolation.
- Compatible with React 18+ and React StrictMode; cleanup is automatic on unmount.
- ESM, CommonJS, and complete TypeScript types.

## Configure the SDK and obtain a Hook

Configure it once in a project module:

```ts
// src/lib/captcha.ts
import { createSliderCaptcha } from "@node-slider-captcha/react";

export const useSliderCaptcha = createSliderCaptcha({
  // Simplified Chinese by default. A same-origin /api reverse proxy is recommended, in which case baseUrl is unnecessary.
});
```

Options for `createSliderCaptcha(config?)`:

| Option | Description |
|---|---|
| `baseUrl?` | CAPTCHA service origin. Omit it with a same-origin reverse proxy. A separate domain requires a gateway or server-side CORS configuration. |
| `locale?` | `zh-CN` or `en` |
| `messages?` | Override interface copy |
| `requestInit?` | Additional fetch options, such as `credentials` |
| `fetch?` | Replace the request implementation in advanced scenarios |

## Use in a component

```tsx
import { useState } from "react";
import { SliderCaptchaError } from "@node-slider-captcha/react";
import { useSliderCaptcha } from "~/lib/captcha";

export function ProtectedActionButton({ resourceId }: { resourceId: string }) {
  const { open, cancel, reset, state } = useSliderCaptcha();
  const [submitting, setSubmitting] = useState(false);

  const handleClick = async () => {
    if (state !== "ready" || submitting) return;

    let ticket: string | null;
    try {
      ticket = await open();
    } catch (error) {
      if (error instanceof SliderCaptchaError) console.error(error.code);
      return;
    }

    if (!ticket) return; // The user closed verification or called cancel/reset

    setSubmitting(true);
    try {
      const response = await fetch("/api/business-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId, captchaTicket: ticket }),
      });
      if (!response.ok) reset();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <button type="button" disabled={state !== "ready" || submitting} onClick={handleClick}>
      {state === "preparing" ? "Preparing component" : "Continue"}
    </button>
  );
}
```

Each call to `useSliderCaptcha()` creates an independent instance for the current component. Multiple buttons in the same project each have their own challenge and dialog while sharing the factory configuration.

## Hook return value

The Hook returns a named object, so it does not depend on array positions and has no separate `ready` property.

### `open(): Promise<string | null>`

- Opens the SDK dialog. If the challenge is still being prepared, a loading state is shown.
- After successful verification, keeps a success-feedback state for about 1.2 seconds: the status bar shows the drag duration, and the slider turns green with a completion icon ✔. When the delay ends, the dialog closes and the Promise resolves to a one-time ticket string.
- Returns `null` when the user closes the dialog, calls `cancel()`, or calls `reset()`.
- Rejects with `SliderCaptchaError` for unrecoverable loading or protocol errors.
- Calling it again while already open returns the same Promise.

### `cancel(): void`

- Closes the current dialog.
- Keeps an unsubmitted challenge available for the next `open()`.
- Returns to a safe idle state if dragging or verification is in progress.
- Resolves an unfinished `open()` with `null`.

### `reset(): void`

- Discards the current challenge, drag state, and any previously successful ticket.
- Resolves an unfinished `open()` with `null`.
- Immediately requests a new challenge in the background.
- The next `open()` waits for the new challenge to become ready before showing.

### `state: SliderCaptchaState`

| State | Meaning | Dialog |
|---|---|---|
| `preparing` | Loading challenge, images, and decoding in the background | Hidden |
| `ready` | The challenge is ready and `open()` can be triggered | Hidden |
| `opening` | `open()` was called and is waiting for an unready challenge | Visible or about to become visible |
| `presenting` | Waiting for the user to drag, or replacing a challenge after failure | Visible |
| `verifying` | Progress was submitted and the server result is pending | Visible |
| `success` | A one-time ticket has been issued | Brief state, then the next challenge preloads automatically |
| `error` | Cannot recover automatically; retry with another `open()` or `reset()` | Hidden |

Business success is determined by the ticket returned from `open()`. `success` corresponds to the roughly 1.2-second success-feedback delay; after it ends, the SDK automatically enters `preparing → ready` for the next challenge.

## Internationalization configuration (i18n)

`locale` is optional and defaults to `zh-CN`; `zh-CN` and `en` are built in. `messages` can override any copy, including the title, status hints, countdown formats, and accessible names for the dialog and close button:

```ts
import type { SliderCaptchaMessages } from "@node-slider-captcha/react";

const useSliderCaptcha = createSliderCaptcha({
  locale: "en",
  messages: {
    title: "Confirm you are human",
    dragHint: "Slide the piece into the gap",
    successTimed: (ms) => `Verified in ${(ms / 1000).toFixed(1)}s`,
  } satisfies Partial<SliderCaptchaMessages>,
});
```

To add another language, provide a complete `SliderCaptchaMessages` object and pass only `messages`. Missing fields fall back to the default `zh-CN`. `locale/messages` is fixed when the factory is created and cannot be hot-switched at runtime. To change languages, create a new Hook factory with the new configuration or remount the application. See the “Internationalization (i18n)” section of the repository root [README.en.md](../../README.en.md#internationalization-i18n) for the complete field table and custom-language example.

## Backend endpoints and data structures

The React SDK does not call the business backend directly and does not make business code create challenges or calculate slider progress. The adapter calls these endpoints internally:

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

The business frontend sends the ticket from `open()` to its own business API:

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // Define other business fields in the project, such as resourceId
}
```

The business backend then sends this request to the CAPTCHA service:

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

`CAPTCHA_SERVICE_KEY` may exist only in the business backend. `/api/demo/action` is only for the home page demo. A real project has its backend call the consumption endpoint and performs the original operation only after `ok: true`. See [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md) for complete structures and [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md) for backend examples.

## Lifecycle and React StrictMode

Each mount creates an independent dialog host and core instance. On unmount:

- Hides and removes the dialog host.
- Aborts image and challenge requests and any pending `open()`.
- Clears Escape/close handlers, timers, and observers.
- Resolves an unfinished `open()` with `null`.

React StrictMode in development mounts, cleans up, and mounts again. Only one dialog host and one background challenge remain.

## Build outputs

`npm run build:react-sdk` generates:

- `dist/index.js` + source map: ESM
- `dist/index.cjs` + source map: CommonJS
- `dist/types/index.d.ts`: TypeScript type entry

The package is imported only as a JavaScript module. It does not register globals or provide a direct `<script>` include.

## Multiple delivery types

The React SDK is available as multiple delivery types. It is published as the `@node-slider-captcha/react` npm package and also as a directly copyable JS SDK that does not require npm. Both delivery types share the same interface. The directly copyable version is available under `release/vendor/slider-captcha/` in the repository and can be downloaded as a ZIP from the delivery section of the product home page. See [vendor/README.en.md](vendor/README.en.md) for integration instructions. Moving between the two types only requires changing the import path passed to `createSliderCaptcha`.

## Running the example

From the repository root:

```bash
npm run build
npm start
```

Open `http://127.0.0.1:3000/?framework=react#examples`. On the unified home page, the left side of `#examples` shows the complete React source, while the right side runs the real adapter and demonstrates success timing, the green completion icon, cancel, reset, automatic challenge replacement after an error, and ticket consumption.
