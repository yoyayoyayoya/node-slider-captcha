# @node-slider-captcha/vue

**简体中文** | [English](README.en.md)

Vue 3 Composition API 适配包。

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
  <button :disabled="state !== 'ready'" @click="runProtectedAction">执行操作</button>
</template>
```

`state` 是只读 `Ref<SliderCaptchaState>`，模板中自动解包。`open / cancel / reset` 与原生 SDK 语义一致；组件挂载时后台预热，卸载时自动销毁弹层。

## 后台接口与数据结构

适配器内部自动调用，业务组件不需要手动出题或计算滑动：

| 接口 | 请求 | 响应 |
|---|---|---|
| `POST /api/captcha/slider` | 空请求体 | `SliderChallengeResponse` |
| `POST /api/captcha/slider/verify` | `VerifyCaptchaRequest` | `VerifyResult`，成功包含一次性 `ticket` |

业务前端提交给自己的业务接口：

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // 其他业务字段由项目定义
}
```

业务后端向图形服务消费票据：

```ts
interface ConsumeTicketRequest {
  ticket: string;
}

type ConsumeTicketResponse =
  | { ok: true }
  | { ok: false; code: "TICKET_REJECTED" };
```

消费接口为 `POST /api/captcha/tickets/consume`，请求头必须携带服务端 `X-Captcha-Service-Key`。完整 `SliderChallengeResponse`、`VerifyCaptchaRequest`、`VerifyResult` 和错误码见 [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md)，后端调用示例见 [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md)。

## 国际化（i18n）

`locale` 可选，默认 `zh-CN`，内置 `zh-CN` 与 `en`。`messages` 可局部覆盖文案：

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

要新增其他语言，导入 `SliderCaptchaMessages` 并提供完整文案对象后，只传 `messages`，不要设置未内置的 `locale`。未覆盖字段会回落到 `zh-CN`。文案在创建配置时确定，不支持运行时热切换；切换语言需使用新配置重新创建工厂和组件实例。完整字段表与自定义语言完整示例见仓库根 `README.md` 的“国际化（i18n）”章节。
