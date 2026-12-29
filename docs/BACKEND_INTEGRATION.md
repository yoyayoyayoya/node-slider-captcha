# 业务后端接入指南

业务后端负责执行受保护的业务动作。图形验证 SDK 只负责产生一次性票据；业务后端必须先在服务端消费票据，消费成功后才能继续业务。

## 1. 数据流

```text
浏览器适配 SDK
  │ open() 返回 ticket
  ▼
业务前端 POST /api/business-action { captchaTicket, ...业务字段 }
  │
  ▼
业务后端
  │ 1. 校验自己的业务参数
  │ 2. POST /api/captcha/tickets/consume
  │    X-Captcha-Service-Key: CAPTCHA_SERVICE_KEY
  │    { "ticket": captchaTicket }
  │ 3. 仅在 { "ok": true } 后执行业务动作
  ▼
返回业务结果
```

注意：`captchaTicket` 是业务前端与业务后端之间的示例字段名，项目可以自行改为 `captchaToken`、`captcha_token` 等任意名称。业务后端调用图形服务时，请求体字段必须使用固定名称 `ticket`。

## 2. 环境配置

业务后端需要：

| 环境变量 | 示例 | 说明 |
|---|---|---|
| `CAPTCHA_SERVICE_URL` | `http://127.0.0.1:3000` | 验证服务地址；同机部署使用内网地址 |
| `CAPTCHA_SERVICE_KEY` | 与验证服务相同 | 只存在于服务端，禁止下发浏览器 |

验证服务对应配置：

```dotenv
CAPTCHA_SERVICE_KEY=replace-with-a-long-random-key
CAPTCHA_TICKET_SCOPE=business:protected-action
```

签发与消费使用同一个 `CAPTCHA_TICKET_SCOPE`。作用域不同会返回 `TICKET_REJECTED`。

## 3. 票据消费接口

```http
POST /api/captcha/tickets/consume
Accept: application/json
Content-Type: application/json
X-Captcha-Service-Key: <CAPTCHA_SERVICE_KEY>

{"ticket":"<前端提交的 captchaTicket>"}
```

成功：

```json
{"ok":true}
```

票据无效、过期、重放或作用域不符：

```json
{"ok":false,"code":"TICKET_REJECTED"}
```

服务密钥错误：

```http
HTTP/1.1 401 Unauthorized
{"ok":false,"code":"UNAUTHORIZED"}
```

密钥错误时票据不会被消费。票据消费成功后，即使后续业务动作失败，该票据也不能再次使用；重试需要前端重新完成验证并取得新票据。

## 4. Node.js 业务后端示例

下面的 Fastify 处理器使用 Node.js 24 内置 `fetch`，不需要额外验证 SDK：

```ts
import Fastify from "fastify";

const app = Fastify();
const captchaServiceUrl = process.env.CAPTCHA_SERVICE_URL ?? "http://127.0.0.1:3000";
const serviceKey = process.env.CAPTCHA_SERVICE_KEY;

if (!serviceKey) {
  throw new Error("CAPTCHA_SERVICE_KEY is required");
}

app.post<{
  Body: { captchaTicket?: string; resourceId?: string };
}>("/api/business-action", async (request, reply) => {
  const { captchaTicket, resourceId } = request.body;

  // 1. 先校验业务自己的基础参数。
  if (!resourceId) {
    return reply.code(400).send({ ok: false, code: "INVALID_RESOURCE" });
  }
  if (!captchaTicket) {
    return reply.code(401).send({ ok: false, code: "CAPTCHA_REQUIRED" });
  }

  // 2. 在服务端消费一次性票据。
  let response: Response;
  try {
    response = await fetch(
      `${captchaServiceUrl}/api/captcha/tickets/consume`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-Captcha-Service-Key": serviceKey,
        },
        body: JSON.stringify({ ticket: captchaTicket }),
        signal: AbortSignal.timeout(3000),
      },
    );
  } catch {
    return reply.code(503).send({ ok: false, code: "CAPTCHA_UNAVAILABLE" });
  }

  if (!response.ok) {
    return reply.code(503).send({ ok: false, code: "CAPTCHA_UNAVAILABLE" });
  }

  const result = (await response.json()) as { ok: boolean; code?: string };
  if (!result.ok) {
    return reply.code(401).send({ ok: false, code: "CAPTCHA_REQUIRED" });
  }

  // 3. 只有这里才执行原业务。业务失败时票据仍已消费。
  const businessResult = await performProtectedAction(resourceId);
  return { ok: true, result: businessResult };
});

declare function performProtectedAction(resourceId: string): Promise<unknown>;

await app.listen({ host: "127.0.0.1", port: 3100 });
```

业务前端只提交自己的业务字段和 `captchaTicket`：

```ts
await fetch("/api/business-action", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    resourceId,
    captchaTicket: ticket,
  }),
});
```

## 5. Python 业务后端示例

Python 后端直接使用标准库调用 REST 接口即可，不需要额外 SDK。以下代码可以放在 Flask、FastAPI 或 Django 的业务处理函数中：

```python
import json
import os
import urllib.error
import urllib.request

CAPTCHA_SERVICE_URL = os.environ.get("CAPTCHA_SERVICE_URL", "http://127.0.0.1:3000")
CAPTCHA_SERVICE_KEY = os.environ["CAPTCHA_SERVICE_KEY"]

def consume_ticket(ticket: str) -> bool:
    request = urllib.request.Request(
        f"{CAPTCHA_SERVICE_URL}/api/captcha/tickets/consume",
        data=json.dumps({"ticket": ticket}).encode("utf-8"),
        method="POST",
        headers={
            "Accept": "application/json",
            "Content-Type": "application/json",
            "X-Captcha-Service-Key": CAPTCHA_SERVICE_KEY,
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=3) as response:
            result = json.load(response)
    except urllib.error.HTTPError as error:
        if error.code == 401:
            raise RuntimeError("CAPTCHA_SERVICE_KEY is invalid") from error
        raise RuntimeError("Captcha service request failed") from error
    except (urllib.error.URLError, TimeoutError) as error:
        raise RuntimeError("Captcha service is unavailable") from error
    return result.get("ok") is True

def protected_action(resource_id: str | None, captcha_ticket: str | None):
    if not resource_id:
        return {"ok": False, "code": "INVALID_RESOURCE"}, 400
    if not captcha_ticket or not consume_ticket(captcha_ticket):
        return {"ok": False, "code": "CAPTCHA_REQUIRED"}, 401

    return {"ok": True, "result": perform_protected_action(resource_id)}, 200
```

业务路由只需把请求 JSON 中的 `resourceId` 与 `captchaTicket` 传给 `protected_action`，并对 `RuntimeError` 返回 HTTP 503 `CAPTCHA_UNAVAILABLE`。

## 6. 推荐业务顺序

1. 校验业务基础参数。
2. 调用图形服务消费 `captchaTicket`。
3. 只有消费返回 `ok: true` 才执行业务动作。
4. 把消费失败映射为业务 API 的 `CAPTCHA_REQUIRED` 等错误。
5. 不要把 `CAPTCHA_SERVICE_KEY` 返回给浏览器或写入日志。
6. 不要允许同一票据重试业务动作；需要重试时由前端重新验证取得新票据。

## 7. 接口与类型索引

- 前端涉及的全部接口和数据结构：[FRONTEND_INTEGRATION_API.md](FRONTEND_INTEGRATION_API.md)
- 自托管部署与票据接口验收入口：[SELF_HOSTING.md](SELF_HOSTING.md)
