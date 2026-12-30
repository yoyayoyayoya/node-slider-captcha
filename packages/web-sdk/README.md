# @node-slider-captcha/web-sdk

**简体中文** | [English](README.en.md)

框架无关的原生 JavaScript/TypeScript SDK，也是 Vue、Angular、Svelte、Solid 和 Web Components 适配器的共同底座。

## 使用

```ts
import { createSliderCaptcha } from "@node-slider-captcha/web-sdk";

const captcha = createSliderCaptcha(); // 默认 zh-CN

const unsubscribe = captcha.subscribe((state) => {
  button.disabled = state !== "ready";
  button.textContent = state === "preparing" ? "组件准备中" : "执行操作";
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

// 页面销毁时
captcha.destroy();
```

`createSliderCaptcha(config)` 立即在后台准备题目并创建自己的 Shadow DOM 弹层；不需要提前渲染容器。

## 控制器 API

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

- `open()`：显示弹层；滑动成功后等待约 1.2 秒成功反馈，再返回一次性票据字符串；取消或重置返回 `null`。
- `cancel()`：关闭弹层；未提交的题目保留到下次打开。
- `reset()`：丢弃当前题并重新在后台准备。
- `subscribe()`：立即收到当前状态，后续状态变化持续推送；返回取消订阅函数。
- `destroy()`：移除弹层、计时器、事件和后台实例。

状态：`preparing / ready / opening / presenting / verifying / success / error`。

## 配置

`baseUrl?`、`locale?`、`messages?`、`requestInit?`、`fetch?`。本地私有部署不要求 AppID，同源时 `baseUrl` 可以省略。

## 后台接口与数据结构

业务前端不需要手动调用出题和校验接口，SDK 会自动完成：

- `POST /api/captcha/slider`：创建题目，空请求体，返回 `SliderChallengeResponse`。
- `POST /api/captcha/slider/verify`：提交 `VerifyCaptchaRequest`，成功返回一次性 `ticket`。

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

业务前端拿到 `open()` 返回的票据后，只提交给自己的业务后端：

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // 其余字段由业务项目自行定义
}
```

业务后端再调用图形服务：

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

只有业务后端收到 `ok: true` 才能执行业务动作。完整结构、错误码和调用顺序见 [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md) 与 [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md)。

## 国际化（i18n）

`locale` 可选，默认 `zh-CN`；内置 `zh-CN` 与 `en`。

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

`messages` 支持局部覆盖；要新增其他语言，可从本包导入 `SliderCaptchaMessages`，提供完整字段后传入 `messages`，不要设置未内置的 `locale`。字段覆盖标题、弹层对话框名称与关闭按钮、加载/拖动/校验/成功/失败/限流提示、耗时与倒计时格式、图片替代文本及滑块无障碍文案。缺少的字段会回落到 `zh-CN`。`locale` 在实例创建时确定，不支持运行时热切换；需要切换语言时销毁旧实例并使用新配置创建。

如果项目需要先合并再使用文案对象，可调用本包导出的 `resolveMessages(locale?, overrides?)`，它会返回合并后的完整 `SliderCaptchaMessages`。完整字段表和自定义语言示例见仓库根 `README.md` 的“国际化（i18n）”章节。

## 构建与交付

提供 ESM、CommonJS、source map 与 TypeScript 类型，不使用全局变量或 `<script>` 直链。
