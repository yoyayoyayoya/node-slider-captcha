# @node-slider-captcha/element

**简体中文** | [English](README.en.md)

原生 Web Component / Lit 项目可用的适配包。它通过 JavaScript 模块导入并注册 `<slider-captcha>`，不使用全局脚本或 `<script>` 直链。

```ts
import "@node-slider-captcha/element";
```

```html
<slider-captcha id="captcha"></slider-captcha>
<button id="open" type="button">执行操作</button>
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

支持属性 `base-url`、`locale` 和 JavaScript 属性 `messages`；元素方法 `open / cancel / reset / subscribe`；事件 `statechange`、`ticket`。控件自身不占据布局，SDK 弹层仍使用独立 Shadow DOM。

## 后台接口与数据结构

Web Component 内部自动调用，业务代码不需要手动出题或计算滑动：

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

`locale` 属性可选，默认 `zh-CN`，内置值为 `zh-CN` 与 `en`：

```html
<slider-captcha locale="en"></slider-captcha>
```

局部覆盖或新增语言通过元素的 `messages` 属性传入。它与 Web SDK 使用同一套 `SliderCaptchaMessages`：

```ts
import type { SliderCaptchaElement, SliderCaptchaMessages } from "@node-slider-captcha/element";

const element = document.querySelector<SliderCaptchaElement>("#captcha")!;

element.messages = {
  title: "Confirm you are human",
  dragHint: "Slide the piece into the gap",
} satisfies Partial<SliderCaptchaMessages>;
```

要新增其他语言，提供完整的 `SliderCaptchaMessages` 对象并赋值给 `element.messages`，同时不要设置 `locale` 属性。未覆盖字段会回落到 `zh-CN`。设置 `messages` 会重建该元素内部的控制器并重新准备题目；文案不支持在单次验证过程中热切换。完整字段表与自定义语言完整示例见仓库根 `README.md` 的“国际化（i18n）”章节。
