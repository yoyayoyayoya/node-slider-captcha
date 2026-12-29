# 前端接入涉及的后台接口与数据结构

本文适用于 `@node-slider-captcha/web-sdk`、React、Vue、Angular、Svelte、Solid 和 Web Components 适配包。业务前端不需要手动实现滑块逻辑，但需要了解浏览器 SDK 自动调用的接口、业务前端传给业务后端的数据，以及业务后端消费票据的协议。

## 1. 调用链

```text
浏览器适配 SDK
  │ 自动：创建题目、提交滑动结果、取得一次性票据
  ▼
自托管图形验证服务

业务前端
  │ 只提交：{ captchaTicket: string }
  ▼
业务后端
  │ 服务间调用：消费一次性票据
  ▼
自托管图形验证服务 /api/captcha/tickets/consume
  │ { ok: true } 后才继续
  ▼
执行原业务动作
```

前端只拿到不透明票据字符串。目标滑块进度、服务端安装密钥和消费结果都不暴露给浏览器。

## 2. 浏览器 SDK 自动调用的接口

以下接口由 SDK 内部自动调用，业务前端通常不需要手动触发。

### POST /api/captcha/slider

创建题目，空请求体。成功返回：

```ts
interface SliderChallengeResponse {
  challengeId: string;
  background: string;
  piece: string;
  canvas: { width: number; height: number };
  pieceBox: { width: number; height: number; top: number };
  expiresInMs: number;
}
```

- `background`、`piece`：背景图和透明拼图块，可以是 data URL 或同源图片地址。
- `canvas`：原图坐标系尺寸。
- `pieceBox`：拼图块尺寸与顶部位置。
- 响应不包含目标进度。

### POST /api/captcha/slider/verify

SDK 在用户完成拖动后自动提交：

```ts
interface VerifyCaptchaRequest {
  challengeId: string;
  progressBps: number; // 0-10000，归一化进度
  durationMs?: number; // 本次拖动耗时
  trail?: Array<{ p: number; t: number }>;
}

type VerifyResult =
  | { success: true; ticket: string; expiresInMs: number }
  | { success: false; code: "CAPTCHA_REJECTED" };
```

- `progressBps`：0 到 10000 的整数，表示滑块归一化进度。
- `trail`：可选的采样轨迹，`p` 为进度，`t` 为相对时间毫秒。
- 每道题只允许校验一次。
- 适配 SDK 的 `open()` 只把成功结果中的 `ticket` 字符串返回给业务代码。

## 3. 业务前端到业务后端

业务前端在 `open()` 返回票据后调用自己的业务接口。字段名 `captchaTicket` 是推荐约定，业务接口可以同时携带自己的业务字段：

```ts
interface ProtectedActionRequest {
  captchaTicket: string;
  // 其他业务字段由项目自行定义
}
```

示例：

```json
{
  "captchaTicket": "nsc_xxxxx",
  "businessField": "value"
}
```

业务后端返回自己的成功或失败结构，例如：

```ts
type ProtectedActionResponse =
  | { ok: true; result: unknown }
  | { ok: false; code: "CAPTCHA_REQUIRED" | "BUSINESS_REJECTED" };
```

收到 `CAPTCHA_REQUIRED` 时，前端可以调用 SDK 的 `reset()` 准备新题，再让用户重新验证。

## 4. 业务后端到图形服务

业务后端收到 `captchaTicket` 后，在服务端调用：

```http
POST /api/captcha/tickets/consume
Accept: application/json
Content-Type: application/json
X-Captcha-Service-Key: <CAPTCHA_SERVICE_KEY>

{"ticket":"<captchaTicket>"}
```

请求与响应类型：

```ts
interface ConsumeTicketRequest {
  ticket: string;
}

type ConsumeTicketResponse =
  | { ok: true }
  | { ok: false; code: "TICKET_REJECTED" };
```

- `ticket`：前端提交的 `captchaTicket`。
- `CAPTCHA_SERVICE_KEY`：仅供业务后端使用，禁止写入浏览器代码、日志或前端构建产物。
- `{ ok: true }`：票据有效且已原子消费，可以继续执行受保护业务动作。
- `{ ok: false, code: "TICKET_REJECTED" }`：票据无效、过期、重放或作用域不符。
- HTTP 401 `{ ok: false, code: "UNAUTHORIZED" }`：安装密钥错误，票据不会被消费。
- 票据是一次性的。业务动作执行失败时，本次票据仍已消费；重试需要重新验证并取得新票据。

业务后端完整接入示例（Node.js 与 Python）见 [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md)。

## 5. 健康检查

业务监控可调用：

```http
GET /healthz
```

成功响应：

```json
{"status":"ok","store":"memory"}
```

`store` 可能是 `memory` 或 `redis`。

## 6. 前端公开状态与错误码

适配 SDK 返回：

```ts
type SliderCaptchaState =
  | "preparing"
  | "ready"
  | "opening"
  | "presenting"
  | "verifying"
  | "success"
  | "error";

type SliderCaptchaErrorCode =
  | "INVALID_CONTAINER"
  | "INVALID_RESPONSE"
  | "NETWORK_ERROR"
  | "HTTP_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "TICKET_EXPIRED"
  | "ABORTED"
  | "DESTROYED";
```

正常对齐失败、自动重试和过期主要由 SDK 恢复；不可恢复错误通过 `SliderCaptchaError` reject 或 `error` 状态暴露。业务是否成功仍以业务后端的消费结果和业务返回值为准。
