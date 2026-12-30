# @node-slider-captcha/vue

[简体中文](README.md) | **English**

Vue 3 Composition API adapter.

```ts
import { createSliderCaptcha } from "@node-slider-captcha/vue";

export const useSliderCaptcha = createSliderCaptcha();
```

```vue
<script setup lang="ts">
import { useSliderCaptcha } from "~/lib/captcha";

const { open, cancel, reset, state } = useSliderCaptcha();

async function runProtectedAction() {
  if (state.value !== "ready") return;
  const ticket = await open();
  if (!ticket) return;
  await fetch("/api/business-action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ captchaTicket: ticket }),
  });
}
</script>

<template>
  <button :disabled="state !== 'ready'" @click="runProtectedAction">Continue</button>
</template>
```

`state` is a readonly `Ref<SliderCaptchaState>` and unwraps automatically in templates. `open / cancel / reset` have the same semantics as in the native SDK. The component prewarms challenges in the background when mounted and destroys the dialog automatically when unmounted.

## Backend endpoints and data structures

The adapter calls these endpoints automatically. Business components do not create challenges or calculate slider progress manually:

| Endpoint | Request | Response |
|---|---|---|
| `POST /api/captcha/slider` | Empty request body | `SliderChallengeResponse` |
| `POST /api/captcha/slider/verify` | `VerifyCaptchaRequest` | `VerifyResult`, containing a one-time `ticket` on success |

The business frontend submits the ticket to its own business endpoint:

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // Define other business fields in the project
}
```

The business backend consumes the ticket through the CAPTCHA service:

```ts
interface ConsumeTicketRequest {
  ticket: string;
}

type ConsumeTicketResponse =
  | { ok: true }
  | { ok: false; code: "TICKET_REJECTED" };
```

The consumption endpoint is `POST /api/captcha/tickets/consume`, and the request header must contain the server-side `X-Captcha-Service-Key`. See [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md) for the complete `SliderChallengeResponse`, `VerifyCaptchaRequest`, `VerifyResult`, and error codes, and [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md) for backend examples.

## Internationalization (i18n)

`locale` is optional and defaults to `zh-CN`; `zh-CN` and `en` are built in. `messages` can override individual strings:

```ts
import { createSliderCaptcha, type SliderCaptchaMessages } from "@node-slider-captcha/vue";

export const useSliderCaptcha = createSliderCaptcha({
  locale: "en",
  messages: {
    title: "Confirm you are human",
    dragHint: "Slide the piece into the gap",
  } satisfies Partial<SliderCaptchaMessages>,
});
```

To add another language, import `SliderCaptchaMessages`, provide a complete message object, and pass only `messages` without an unsupported `locale`. Missing fields fall back to `zh-CN`. Copy is fixed when configuration is created and cannot be hot-switched at runtime. To switch languages, create a new factory and component instance with the new configuration. See the “Internationalization (i18n)” section of the repository root [README.en.md](../../README.en.md#internationalization-i18n) for the complete field table and custom-language example.
