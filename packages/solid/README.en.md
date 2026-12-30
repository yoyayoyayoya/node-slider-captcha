# @node-slider-captcha/solid

[简体中文](README.md) | **English**

SolidJS adapter that exposes reactive state through a Signal.

```tsx
import { createSliderCaptcha } from "@node-slider-captcha/solid";

const useSliderCaptcha = createSliderCaptcha();

export function ProtectedAction() {
  const { open, cancel, reset, state } = useSliderCaptcha();

  const runProtectedAction = async () => {
    if (state() !== "ready") return;
    const ticket = await open();
    if (!ticket) return;
    await fetch("/api/business-action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ captchaTicket: ticket }),
    });
  };

  return (
    <button disabled={state() !== "ready"} onClick={runProtectedAction}>
      Continue
    </button>
  );
}
```

`state` is an `Accessor<SliderCaptchaState>`. The controller prewarms in the background after the component mounts and is destroyed during cleanup; server-side rendering does not create DOM nodes.

## Backend endpoints and data structures

The adapter calls these endpoints automatically. Business components do not create challenges or calculate slider progress manually:

| Endpoint | Request | Response |
|---|---|---|
| `POST /api/captcha/slider` | Empty request body | `SliderChallengeResponse` |
| `POST /api/captcha/slider/verify` | `VerifyCaptchaRequest` | `VerifyResult`, containing a one-time `ticket` on success |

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

The business backend calls `POST /api/captcha/tickets/consume` with the server-side `X-Captcha-Service-Key` and continues the original operation only when `ok: true` is returned. See [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md) for complete structures and [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md) for backend examples.

## Internationalization (i18n)

`locale` is optional and defaults to `zh-CN`; `zh-CN` and `en` are built in. `messages` can override individual strings:

```ts
import { createSliderCaptcha, type SliderCaptchaMessages } from "@node-slider-captcha/solid";

const useSliderCaptcha = createSliderCaptcha({
  locale: "en",
  messages: {
    title: "Confirm you are human",
    dragHint: "Slide the piece into the gap",
  } satisfies Partial<SliderCaptchaMessages>,
});
```

To add another language, import `SliderCaptchaMessages`, provide a complete message object, and pass only `messages` without an unsupported `locale`. Missing fields fall back to `zh-CN`. Copy is fixed when configuration is created and cannot be hot-switched at runtime. To switch languages, create a new factory and component instance with the new configuration. See the “Internationalization (i18n)” section of the repository root [README.en.md](../../README.en.md#internationalization-i18n) for the complete field table and custom-language example.
