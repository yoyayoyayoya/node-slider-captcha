# @node-slider-captcha/react

**简体中文** | [English](README.en.md)

Node Slider Captcha 的 React Hook SDK。它在框架无关的 Web SDK 之上提供后台预热、SDK 自有弹层、取消、重置和公开状态映射。

## 特点

- 配置一次得到专属 Hook，不需要 React Provider；
- 本地私有部署不需要 AppID、SceneID 或厂商 `captchaId`；
- 组件渲染时后台准备题目，用户触发时显示弹层；
- Hook 返回具名对象 `{ open, cancel, reset, state }`；
- `open()` 成功直接返回一个不透明的一次性票据；
- 弹层、遮罩、关闭按钮、Escape、焦点恢复和样式隔离由 SDK 管理；
- 兼容 React 18+ 与 React StrictMode，组件卸载自动清理；
- ESM、CommonJS 和完整 TypeScript 类型。

## 配置 SDK 并得到 Hook

项目内选择一个模块配置一次：

```ts
// src/lib/captcha.ts
import { createSliderCaptcha } from "@node-slider-captcha/react";

export const useSliderCaptcha = createSliderCaptcha({
  // 默认简体中文；推荐通过同域 /api 反向代理连接，此时无需 baseUrl
});
```

`createSliderCaptcha(config?)` 的配置：

| 选项 | 说明 |
|---|---|
| `baseUrl?` | 图形服务 origin；同域反向代理时留空；独立域名需要网关或服务端允许跨域 |
| `locale?` | `zh-CN` 或 `en` |
| `messages?` | 覆盖界面文案 |
| `requestInit?` | 额外的 fetch 设置，例如 `credentials` |
| `fetch?` | 高级场景下替换请求实现 |

## 在组件中使用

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

    if (!ticket) return; // 用户关闭验证或调用了 cancel/reset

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
      {state === "preparing" ? "验证组件准备中" : "执行操作"}
    </button>
  );
}
```

每次调用 `useSliderCaptcha()` 都会为当前组件建立独立实例。同一个项目中的多个按钮各自拥有题目和弹层，但共享工厂方法的配置。

## Hook 返回值

Hook 返回具名对象，不依赖数组位置，也没有单独的 `ready` 字段。

### `open(): Promise<string | null>`

- 显示 SDK 弹层；题目仍在准备时显示加载状态；
- 滑动成功后先保留约 1.2 秒成功反馈：状态栏显示本次拖动耗时，滑块变为绿色并显示完成图标 ✔；缓冲结束后关闭弹层，Promise 得到一个一次性票据字符串；
- 用户关闭弹层、调用 `cancel()` 或 `reset()` 时得到 `null`；
- 不可恢复的加载或协议错误以 `SliderCaptchaError` reject；
- 已经打开时重复调用返回同一个 Promise。

### `cancel(): void`

- 关闭当前弹层；
- 未提交的题目保留，下次 `open()` 可以继续使用；
- 如果正在拖动或校验，回到安全的待机状态；
- 未完成的 `open()` 得到 `null`。

### `reset(): void`

- 丢弃当前题目、拖动状态和已成功的旧票据；
- 未完成的 `open()` 得到 `null`；
- 立即在后台请求一道新题；
- 下一次 `open()` 等待新题准备完成后显示。

### `state: SliderCaptchaState`

| 状态 | 含义 | 弹层 |
|---|---|---|
| `preparing` | 后台加载题目、图片并解码 | 隐藏 |
| `ready` | 题目已准备好，可以触发 `open()` | 隐藏 |
| `opening` | 已经调用 `open()`，等待未准备好的题目 | 显示或即将显示 |
| `presenting` | 验证界面等待用户拖动，或失败后自动换题 | 显示 |
| `verifying` | 已提交进度，等待服务端结果 | 显示 |
| `success` | 已签发一次性票据 | 短暂状态，随后自动预加载下一题 |
| `error` | 无法自动恢复，需要下一次 `open()` 或 `reset()` 重试 | 隐藏 |

业务是否成功以 `open()` 返回票据为准。`success` 对应约 1.2 秒的成功反馈缓冲；缓冲结束后 SDK 自动进入下一题的 `preparing → ready`。

## 国际化配置（i18n）

`locale` 可选，默认 `zh-CN`，内置 `zh-CN` 与 `en`。`messages` 可覆盖任意文案，包括组件内的标题、状态提示、倒计时格式，以及弹层对话框和关闭按钮的无障碍名称：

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

要新增其他语言，提供完整 `SliderCaptchaMessages` 并只传 `messages`。未覆盖字段会回落到默认 `zh-CN`。`locale/messages` 在创建时确定，不支持运行时热切换；需要切换语言时请传入新配置创建新的 Hook 工厂或重新挂载应用。完整字段表与自定义语言完整示例见仓库根 `README.md` 的“国际化（i18n）”章节。

## 后台接口与数据结构

React SDK 不直接调用业务后端，也不让业务代码手动出题或计算滑动。适配器内部自动调用：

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

业务前端把 `open()` 返回的票据交给自己的业务接口：

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // 其他业务字段由项目定义，例如 resourceId
}
```

业务后端再向图形服务发送：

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

`CAPTCHA_SERVICE_KEY` 只能存在业务后端。/api/demo/action 仅用于主页演示；真实项目由业务后端调用消费接口，`ok: true` 后才执行原业务。完整结构见 [FRONTEND_INTEGRATION_API.md](../../docs/FRONTEND_INTEGRATION_API.md)，后端示例见 [BACKEND_INTEGRATION.md](../../docs/BACKEND_INTEGRATION.md)。

## 生命周期与 React StrictMode

每次挂载创建独立弹层宿主和核心实例。卸载时：

- 隐藏并移除弹层宿主；
- 中止图片、挑战和正在等待的 `open()`；
- 清理 Escape/关闭事件、倒计时与观察器；
- 未完成的 `open()` 得到 `null`。

React StrictMode 开发环境会挂载、清理、再次挂载；最终只保留一个弹层宿主和一道后台题目。

## 构建产物

`npm run build:react-sdk` 生成：

- `dist/index.js` + source map：ESM；
- `dist/index.cjs` + source map：CommonJS；
- `dist/types/index.d.ts`：TypeScript 类型入口。

包只通过 JavaScript 模块导入，不注册全局变量，不提供 `<script>` 直链。

## 多类型交付

React SDK 采用多类型交付。它对应 `@node-slider-captcha/react` npm 包，也提供无需 npm 的直接复制版 JS SDK；后续交付类型继续共用相同接口。直接复制版位于仓库 `release/vendor/slider-captcha/`，可从产品主页的交付下载章节直接下载 ZIP；接入说明见 [vendor/README.md](vendor/README.md)。当前两种类型只需替换 `createSliderCaptcha` 的 import 路径。

## 运行示例

仓库根目录执行：

```bash
npm run build
npm start
```

打开 `http://127.0.0.1:3000/?framework=react#examples`。统一主页的 `#examples` 左侧展示 React 完整源码，右侧运行真实适配器示例，并演示成功耗时、绿色完成图标、取消、重置、错误后自动换题和票据消费。
