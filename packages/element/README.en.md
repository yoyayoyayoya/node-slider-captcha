# @node-slider-captcha/element

[简体中文](README.md) | **English**

Adapter for native Web Components and Lit projects. It registers `<slider-captcha>` through a JavaScript module import and does not use globals or a direct `<script>` include.

```ts
import "@node-slider-captcha/element";
```

```html
<slider-captcha id="captcha"></slider-captcha>
<button id="open" type="button">Continue</button>
```

```ts
const element = document.querySelector("slider-captcha");
const button = document.querySelector("#open");

element.subscribe((state) => { button.disabled = state !== "ready"; });
element.addEventListener("statechange", (event) => console.log(event.detail.state));
element.addEventListener("ticket", (event) => console.log(event.detail.ticket));

button.addEventListener("click", async () => {
  const ticket = await element.open();
  if (!ticket) return;
  await fetch("/api/business-action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ captchaTicket: ticket }),
  });
});
```

Supports the `base-url` and `locale` attributes and the JavaScript `messages` property. Element methods are `open / cancel / reset / subscribe`, and events are `statechange` and `ticket`. The element itself occupies no layout space, and the SDK dialog still uses its own Shadow DOM.

## Backend endpoints and data structures

The Web Component calls these endpoints automatically. Business code does not create challenges or calculate slider progress manually:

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

The optional `locale` attribute defaults to `zh-CN`; the built-in values are `zh-CN` and `en`:

```html
<slider-captcha locale="en"></slider-captcha>
```

Pass partial overrides or a new language through the element's `messages` property. It uses the same `SliderCaptchaMessages` model as the Web SDK:

```ts
import type { SliderCaptchaElement, SliderCaptchaMessages } from "@node-slider-captcha/element";

const element = document.querySelector<SliderCaptchaElement>("#captcha")!;

element.messages = {
  title: "Confirm you are human",
  dragHint: "Slide the piece into the gap",
} satisfies Partial<SliderCaptchaMessages>;
```

To add another language, assign a complete `SliderCaptchaMessages` object to `element.messages` and do not set the `locale` attribute. Missing fields fall back to `zh-CN`. Setting `messages` rebuilds the element's internal controller and prepares a new challenge; copy cannot be hot-switched during a single verification. See the “Internationalization (i18n)” section of the repository root [README.en.md](../../README.en.md#internationalization-i18n) for the complete field table and custom-language example.
