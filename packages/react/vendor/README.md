# Slider Captcha React SDK · 直接复制版

**简体中文** | [English](README.en.md)

这是不需要 npmjs、私有 registry 或公共 CDN 的离线接入目录。整个 `slider-captcha` 文件夹可以直接复制到现有 React 项目。

## 文件

```text
slider-captcha/
  index.js           ESM 入口，已包含核心 SDK、滑块交互、弹层与 Shadow DOM 样式
  index.js.map       source map
  index.d.ts         自包含 TypeScript 类型声明
  manifest.json      名称、版本、校验和与 React 版本要求
  README.md          中文说明
  README.en.md       英文说明
```

运行环境要求：项目已经安装 React 18 或更新版本，并使用 Vite、webpack、Rspack 等支持 `import` 的构建工具。`react` 复用宿主项目已有依赖，不会重复打包。

## 复制到现有 React 项目

把整个 `slider-captcha` 目录复制到业务项目，例如：

```text
apps/web/app/vendor/slider-captcha/
```

目标位置已经存在旧版本时，用新目录整体替换。不要只替换 `index.js` 而保留旧的 `index.d.ts`、`manifest.json`。

## JavaScript 模块导入

```ts
// apps/web/app/lib/captcha.ts
import { createSliderCaptcha } from "~/vendor/slider-captcha/index.js";

export const useSliderCaptcha = createSliderCaptcha({
  // locale 可选，默认 zh-CN；内置 zh-CN 与 en
});
```

业务组件：

```tsx
import { useState } from "react";
import { SliderCaptchaError } from "~/vendor/slider-captcha/index.js";
import { useSliderCaptcha } from "~/lib/captcha";

export function ProtectedActionButton({ resourceId }: { resourceId: string }) {
  const { open, cancel, reset, state } = useSliderCaptcha();
  const [submitting, setSubmitting] = useState(false);

  const handleProtectedAction = async () => {
    if (state !== "ready" || submitting) return;

    let ticket: string | null;
    try {
      ticket = await open();
    } catch (error) {
      if (error instanceof SliderCaptchaError) console.error(error.code);
      return;
    }

    if (!ticket) return;

    setSubmitting(true);
    try {
      await fetch("/api/business-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId, captchaTicket: ticket }),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <button type="button" disabled={state !== "ready" || submitting} onClick={handleProtectedAction}>
      执行操作
    </button>
  );
}
```

使用前两个相对导入时可以用 `./vendor/slider-captcha/index.js`、`./index.js` 等实际路径；示例中的 `~/lib`、`~` 是 Vite alias。

## 配置

`createSliderCaptcha(config?)` 在模块顶层执行一次，返回项目专属 Hook：

| 配置 | 说明 |
|---|---|
| `baseUrl?` | 图形服务 origin；同源部署或开发代理时省略 |
| `locale?` | 可选，默认 `zh-CN`；内置 `zh-CN` 或 `en` |
| `messages?` | 局部覆盖内置文案，或传入完整的 `SliderCaptchaMessages` 提供其他语言 |
| `requestInit?` | 额外 fetch 设置 |
| `fetch?` | 高级场景替换请求实现 |

Hook 返回 `{ open, cancel, reset, state }`。`open()` 成功后保留约 1.2 秒成功反馈，显示拖动耗时和绿色完成图标 ✔，随后才返回一次性票据。

## 后台接口与数据结构

SDK 内部自动调用 `POST /api/captcha/slider` 和 `POST /api/captcha/slider/verify`，业务组件不需要手动出题或计算滑动。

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

业务前端把 `captchaTicket` 提交给自己的业务 API；业务后端再调用 `POST /api/captcha/tickets/consume`，请求头携带服务端 `X-Captcha-Service-Key`，只有 `ok: true` 才继续原业务。完整挑战与校验结构见 [FRONTEND_INTEGRATION_API.md](../../../docs/FRONTEND_INTEGRATION_API.md)，后端示例见 [BACKEND_INTEGRATION.md](../../../docs/BACKEND_INTEGRATION.md)。

## 自定义国际化文案

覆盖少量英文文案：

```ts
export const useSliderCaptcha = createSliderCaptcha({
  locale: "en",
  messages: {
    title: "Confirm you are human",
    dragHint: "Slide the piece into the gap",
  },
});
```

新增内置以外的语言时，从 `~/vendor/slider-captcha/index.js` 导入 `SliderCaptchaMessages` 类型，提供完整文案对象并只传 `messages`（不要设置 `locale`）。字段包括组件名称、弹层对话框名称与关闭按钮、标题、刷新、加载、拖动、校验、成功耗时、各类失败与限流提示、图片替代文本、倒计时和拖动进度格式；缺失字段会回落到 `zh-CN`。`locale/messages` 在创建时确定，不支持运行时热切换。完整字段表与自定义语言完整示例见仓库根 `README.md` 的“国际化（i18n）”章节。

## 验证接入是否正确

1. 页面渲染后按钮状态从 `preparing` 进入 `ready`；
2. 点击按钮显示 SDK 弹层；
3. 滑动成功后看到“验证通过 · 用时 x.x 秒”和绿色 ✔；
4. 约 1.2 秒后弹层关闭，`open()` 返回票据；
5. 浏览器 Network 只请求业务自己的验证服务和业务 API。

本目录不注册全局变量，不要求通过 `<script>` 标签直接引入。
