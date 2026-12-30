# Slider Captcha React SDK · Direct-copy distribution

[简体中文](README.md) | **English**

This is an offline integration directory that does not require npmjs, a private registry, or a public CDN. Copy the entire `slider-captcha` folder into an existing React project.

## Files

```text
slider-captcha/
  index.js           ESM entry containing the core SDK, slider interaction, dialog, and Shadow DOM styles
  index.js.map       Source map
  index.d.ts         Self-contained TypeScript declarations
  manifest.json      Name, version, checksums, and React version requirement
  README.md          Chinese instructions
  README.en.md       English instructions
```

Runtime requirements: React 18 or newer is already installed in the project, and the build tool supports `import`, such as Vite, webpack, or Rspack. `react` reuses the host project's dependency and is not bundled a second time.

## Copy into an existing React project

Copy the entire `slider-captcha` directory into the business project, for example:

```text
apps/web/app/vendor/slider-captcha/
```

If an older version already exists at the destination, replace the whole directory. Do not replace only `index.js` while keeping an old `index.d.ts` or `manifest.json`.

## JavaScript module import

```ts
// apps/web/app/lib/captcha.ts
import { createSliderCaptcha } from "~/vendor/slider-captcha/index.js";

export const useSliderCaptcha = createSliderCaptcha({
  // locale is optional and defaults to zh-CN; zh-CN and en are built in
});
```

Business component:

```tsx
import { useState } from "react";
import { SliderCaptchaError } from "~/vendor/slider-captcha/index.js";
import { useSliderCaptcha } from "~/lib/captcha";

export function ProtectedActionButton({ resourceId }: { resourceId: string }) {
  const { open, cancel, reset, state } = useSliderCaptcha();
  const [submitting, setSubmitting] = useState(false);

  const handleProtectedAction = async () => {
    if (state !== "ready" || submitting) return;

    let ticket: string | null;
    try {
      ticket = await open();
    } catch (error) {
      if (error instanceof SliderCaptchaError) console.error(error.code);
      return;
    }

    if (!ticket) return;

    setSubmitting(true);
    try {
      await fetch("/api/business-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId, captchaTicket: ticket }),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <button type="button" disabled={state !== "ready" || submitting} onClick={handleProtectedAction}>
      Continue
    </button>
  );
}
```

Replace the two example relative imports with the real paths, such as `./vendor/slider-captcha/index.js` or `./index.js`. `~/lib` and `~` are Vite aliases in the example.

## Configuration

Call `createSliderCaptcha(config?)` once at module scope to obtain a project-specific Hook:

| Option | Description |
|---|---|
| `baseUrl?` | CAPTCHA service origin; omit it for same-origin deployment or a development proxy |
| `locale?` | Optional; defaults to `zh-CN`; built in values are `zh-CN` and `en` |
| `messages?` | Partially override built-in copy or pass a complete `SliderCaptchaMessages` for another language |
| `requestInit?` | Additional fetch options |
| `fetch?` | Replace the request implementation in advanced scenarios |

The Hook returns `{ open, cancel, reset, state }`. After `open()` succeeds, it keeps success feedback for about 1.2 seconds, showing the drag duration and a green completion icon ✔ before returning the one-time ticket.

## Backend endpoints and data structures

The SDK internally calls `POST /api/captcha/slider` and `POST /api/captcha/slider/verify`; business components do not create challenges or calculate slider progress manually.

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // Define other business fields in the project
}

interface ConsumeTicketRequest {
  ticket: string;
}

type ConsumeTicketResponse =
  | { ok: true }
  | { ok: false; code: "TICKET_REJECTED" };
```

The business frontend submits `captchaTicket` to its own business API. The backend then calls `POST /api/captcha/tickets/consume` with the server-side `X-Captcha-Service-Key` and continues the original operation only when `ok: true` is returned. See [FRONTEND_INTEGRATION_API.md](../../../docs/FRONTEND_INTEGRATION_API.md) for complete challenge and verification structures and [BACKEND_INTEGRATION.md](../../../docs/BACKEND_INTEGRATION.md) for backend examples.

## Custom internationalization copy

Override a few English strings:

```ts
export const useSliderCaptcha = createSliderCaptcha({
  locale: "en",
  messages: {
    title: "Confirm you are human",
    dragHint: "Slide the piece into the gap",
  },
});
```

To add a language other than the built-ins, import the `SliderCaptchaMessages` type from `~/vendor/slider-captcha/index.js`, provide a complete copy object, and pass only `messages` without setting `locale`. Fields cover the widget and dialog names, close button, title, refresh, loading, dragging, verification, success duration, error and rate-limit messages, image alternative text, countdown, and drag progress formatting. Missing fields fall back to `zh-CN`. `locale/messages` is fixed when the instance is created and cannot be hot-switched at runtime. See the “Internationalization (i18n)” section of the repository root [README.en.md](../../../README.en.md#internationalization-i18n) for the complete field table and custom-language example.

## Verify the integration

1. After the page renders, the button state moves from `preparing` to `ready`.
2. Clicking the button opens the SDK dialog.
3. After a successful slide, the UI shows “Verification passed · completed in x.x s” and a green ✔.
4. After about 1.2 seconds, the dialog closes and `open()` returns the ticket.
5. In browser Network, requests go only to your own CAPTCHA service and business API.

This directory does not register globals and does not require a direct `<script>` tag.
