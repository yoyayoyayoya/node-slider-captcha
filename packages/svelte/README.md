# @node-slider-captcha/svelte

**简体中文** | [English](README.en.md)

Svelte 5 适配包，状态遵循 Svelte store 的 `subscribe` 契约。

```ts
import { createSliderCaptcha } from "@node-slider-captcha/svelte";

export const useSliderCaptcha = createSliderCaptcha();
```

```svelte
<script lang="ts">
  import { useSliderCaptcha } from "$lib/captcha";

  const { open, cancel, reset, state: captchaState } = useSliderCaptcha();

  async function runProtectedAction() {
    if ($captchaState !== "ready") return;
    const ticket = await open();
    if (!ticket) return;
    await fetch("/api/business-action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ captchaTicket: ticket }),
    });
  }
</script>

<button disabled={$captchaState !== "ready"} on:click={runProtectedAction}>执行操作</button>
```

把返回的 `state` 别名成顶层变量即可用 `$captchaState` 自动订阅。组件销毁时自动销毁控制器，SSR 导入不会访问 DOM。

## 后台接口与数据结构

适配器内部自动调用，业务组件不需要手动出题或计算滑动：

| 接口 | 请求 | 响应 |
|---|---|---|
| `POST /api/captcha/slider` | 空请求体 | `SliderChallengeResponse` |
| `POST /api/captcha/slider/verify` | `VerifyCaptchaRequest` | `VerifyResult`，成功包含一次性 `ticket` |

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // 其他业务字段由项目定义
}

interface ConsumeTicketRequest {
  ticket: string;
}

type ConsumeTicketResponse =
  | { ok: true }
  | { ok: false; code: "TICKET_REJECTED" };
```

业务后端调用 `POST /api/captcha/tickets/consume` 并携带服务端 `X-Captcha-Service-Key`，只有 `ok: true` 才继续原业务。完整结构见 [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md)，后端示例见 [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md)。

## 国际化（i18n）

`locale` 可选，默认 `zh-CN`，内置 `zh-CN` 与 `en`。`messages` 可局部覆盖文案：

```ts
import { createSliderCaptcha, type SliderCaptchaMessages } from "@node-slider-captcha/svelte";

export const useSliderCaptcha = createSliderCaptcha({
  locale: "en",
  messages: {
    title: "Confirm you are human",
    dragHint: "Slide the piece into the gap",
  } satisfies Partial<SliderCaptchaMessages>,
});
```

要新增其他语言，导入 `SliderCaptchaMessages` 并提供完整文案对象后，只传 `messages`，不要设置未内置的 `locale`。未覆盖字段会回落到 `zh-CN`。文案在创建配置时确定，不支持运行时热切换；切换语言需使用新配置重新创建工厂和组件实例。完整字段表与自定义语言完整示例见仓库根 `README.md` 的“国际化（i18n）”章节。
