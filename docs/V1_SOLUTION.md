# 第一版 React 接入方案（历史里程碑）

> 本文记录最初以 React 为起点的 V1 实现过程，不再代表 1.0.0 的完整产品范围。当前多框架统一长页面和七个适配器以根目录 `README.md` 为准。

版本：V1.0  
状态：已确认，进入开发

## 1. 第一版目标

交付一个可私有部署、无 AppID、面向现有 React 项目替换外部图形验证的最小完整版本：

- 浏览器通过 JavaScript 模块导入 React SDK；
- SDK 暴露工厂方法，传入配置后返回 Hook；
- Hook 返回具名对象 `{ open, cancel, reset, state }`；
- 业务组件渲染时 SDK 在后台准备题目，不显示界面；
- 业务代码调用 `open()`，SDK 显示自己管理的弹层；
- 滑动成功得到一个不透明的一次性票据；
- 业务前端把票据交给业务 API；
- 业务后端消费票据，成功后执行原业务操作。

第一版以一个已有的受保护业务入口为设计参照，但不复刻任何第三方 SDK，不引入 Provider，也不要求 AppID、SceneID 或厂商 `captchaId`。

## 2. 非目标

- 不实现多租户 SaaS、在线开户或计费；
- 不实现第三方厂商兼容层；
- 不实现独立部署的控制台；
- 不新增额外的后端包，业务后端直接调用 REST 接口；
- 不新增点选、旋转等验证类型；
- 暂不实现精细场景计费、审计和风控平台。

## 3. 总体架构

```text
React 业务组件
  │ createSliderCaptcha(config) 得到配置后的 Hook
  │ useSliderCaptcha() → { open, cancel, reset, state }
  ▼
@node-slider-captcha/react
  │ 后台预加载、弹层、遮罩、关闭、状态映射
  ▼
@node-slider-captcha/web-sdk
  │ 图片加载、滑块交互、挑战接口、票据等待
  ▼
本地图形验证服务（Node.js）
  │ 挑战、校验、一次性票据
  ▼
业务后端 API
  │ 接收 captchaTicket，消费票据
  ▼
执行原来的受保护业务操作
```

## 4. React 公开接口

### 4.1 配置并得到 Hook

```ts
import { createSliderCaptcha } from "@node-slider-captcha/react";

export const useSliderCaptcha = createSliderCaptcha({
  baseUrl: "https://captcha.internal.example",
});
```

同源或开发代理部署时可以调用 `createSliderCaptcha()`，不传 `baseUrl`。`locale` 同样可选，默认 `zh-CN`，内置 `en`；`messages` 可局部覆盖或提供新语言。配置是模块级的一次性配置，由闭包保存，不使用 React Context/Provider。每个业务组件调用同一个 Hook 时拥有各自的题目实例和操作函数。

配置项：

| 选项 | 说明 |
|---|---|
| `baseUrl?` | 图形服务 origin；空值表示同源 |
| `locale?` | 可选，默认 `zh-CN`，内置 `zh-CN` 或 `en` |
| `messages?` | 局部覆盖内置文案，或传入完整的 `SliderCaptchaMessages` 新增语言 |
| `requestInit?` | 额外 fetch 设置，例如 credentials |
| `fetch?` | 高级替换请求实现 |

不提供 `appId`、`captchaId`、`challengePath`、`verifyPath` 等普通接入配置。

### 4.2 Hook 返回值

```ts
const { open, cancel, reset, state } = useSliderCaptcha();
```

固定具名字段，调用方按名称解构，不依赖返回位置：

| 名称 | 类型 | 说明 |
|---|---|---|
| `open` | `() => Promise<string \| null>` | 打开验证；滑动成功后先展示约 1.2 秒成功反馈，再返回票据；用户取消返回 `null`，不可恢复错误时 reject |
| `cancel` | `() => void` | 关闭当前验证；未提交时保留已准备题目 |
| `reset` | `() => void` | 丢弃当前题及进行中的等待，后台准备新题 |
| `state` | `SliderCaptchaState` | React 响应式状态，是按钮和提示的唯一状态依据 |

不再返回 `ready`。业务代码通过 `state === "ready"` 判断是否可触发。

### 4.3 状态机

```ts
type SliderCaptchaState =
  | "preparing"   // 后台加载题目、图片
  | "ready"       // 题目已准备好，弹层未显示
  | "opening"     // 已调用 open，题目仍在准备中
  | "presenting"  // 弹层已显示，等待拖动或失败后自动换题
  | "verifying"   // 已提交进度，等待服务端结果
  | "success"     // 已取得成功票据
  | "error";      // 无法准备或恢复的错误
```

正常预热：`preparing → ready`。  
立即打开：`ready → presenting → verifying → success → preparing → ready`。  
未就绪时打开：`preparing → opening → presenting → …`。  
用户关闭：`presenting → ready`，未提交题目继续保留。  
显式重置：任意状态 `→ preparing → ready`，未完成 `open()` 返回 `null`。

验证成功后核心 SDK 展示成功耗时，例如“验证通过 · 用时 0.9 秒”，滑块变为绿色背景并显示完成图标 ✔。反馈保留约 1.2 秒后才向业务交付票据并关闭弹层；`success` 是该缓冲阶段的界面状态，业务成功以 `open()` 最终返回票据为准。交付后 SDK 自动预热下一题。

### 4.4 业务包装示例

```tsx
function ProtectedAction() {
  const { open, cancel, reset, state } = useSliderCaptcha();

  const handleProtectedAction = async () => {
    if (state !== "ready") return;
    const ticket = await open();
    if (!ticket) return;

    const response = await api.post("/api/business-action", {
      resourceId,
      captchaTicket: ticket,
    });
    if (!response.data.ok) reset();
  };

  return (
    <button disabled={state !== "ready"} onClick={handleProtectedAction}>
      {state === "preparing" ? "组件准备中" : "执行操作"}
    </button>
  );
}
```

### 4.5 弹层归属

Hook 只返回函数和状态，不返回 JSX。React SDK 在组件挂载时创建自己的 Shadow DOM 弹层宿主并追加到 `document.body`，调用 `open()` 时显示、成功或取消后隐藏，卸载时自动移除。弹层包括遮罩、关闭按钮、Escape 关闭、焦点恢复和内部滑块卡片。

## 5. 前端与后端契约

### 5.1 创建题目

`POST /api/captcha/slider`，空请求体。返回带缺口背景、透明拼图、画布与拼图尺寸、有效期。目标进度只保存在服务端。

### 5.2 校验进度

`POST /api/captcha/slider/verify`，请求体包含 `challengeId`、`progressBps`，以及可选时长和轨迹。成功返回 `ticket` 和 `expiresInMs`。

### 5.3 业务接口消费票据

第一版由项目内业务接口负责消费，例如示例中的 `POST /api/demo/action`：

```json
{ "ticket": "一次性票据" }
```

业务接口先验证自己的基础参数，再调用图形服务消费票据；只有消费成功才执行原来的受保护业务操作。示例服务与业务接口同进程，后续拆分服务时由业务后端直接调用 REST 消费接口。

消费结果应映射到公开错误码；票据无效、过期或已使用时，业务前端可调用 `reset()` 准备新题。

## 6. 页面与工程交付

- `/`：唯一统一产品长页面。固定悬浮 Header 使用章节锚点；在线示例 `#examples` 同时展示当前框架完整代码与实时运行结果；
- 旧 `/examples/` 跳转 `/#examples`，旧 `/react/` 跳转 `/?framework=react#examples`，不再维护独立 React 页面；
- `packages/react`：`@node-slider-captcha/react`，配置工厂、Hook、React 弹层控制器、ESM/CJS/类型产物；
- `packages/web-sdk`：保留框架无关的核心能力，新增取消交互支持；
- `examples/site`：统一长页面与七框架示例源码，构建结果输出到 `public/index.html` 和 `public/site-assets/`。
- `release/vendor/slider-captcha/`、`public/downloads/`：无需 npm 的直接复制版 JS SDK 目录及其下载 ZIP。vendor 由独立脚本生成，不接入根构建脚本。

## 7. 验收标准

1. 主页可访问，点击入口进入 `/?framework=react#examples`；
2. React 示例只通过模块 `import` 使用 SDK；
3. 页面上 `createSliderCaptcha(config)` 在模块顶层调用一次，业务组件只调用 `useSliderCaptcha()`；
4. 组件渲染后后台完成准备，弹层保持隐藏，状态到达 `ready`；
5. 点击业务按钮显示 SDK 弹层；
6. 滑动成功，`open()` 返回字符串票据；
6.1 滑动成功后保留约 1.2 秒成功反馈，状态栏显示拖动耗时，滑块显示绿色 ✔，缓冲结束后才关闭弹层并交付票据；
7. 业务 API 收到票据并首次消费成功，二次消费同一票据失败；
8. 用户取消返回 `null`；`reset()` 返回 `null` 并换题；失败对齐后弹层保持并自动换题；
9. 卸载和 React StrictMode 不残留弹层、计时器或请求；
10. 后端、Web SDK、React SDK 类型检查、单元测试、构建及真实 Chromium 端到端流程通过。
