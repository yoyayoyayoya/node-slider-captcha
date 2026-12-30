# Node Slider Captcha

**简体中文** | [English](README.en.md)

可私有部署、本地无 AppID、面向多个前端框架的滑块图形验证服务与 SDK。

产品由三层组成：

- **图形验证服务**：生成滑块题目、校验滑动结果、签发一次性票据、消费票据。
- **原生 Web SDK**：框架无关的浏览器控制器，负责后台预热、Shadow DOM 弹层、状态机和业务操作函数。
- **框架适配包**：把同一个控制器映射为 React Hook、Vue composable、Angular Signal、Svelte store、Solid Accessor 和 Web Component。

完整业务链路：

```text
前端配置 SDK
→ 组件挂载或运行时在后台准备题目
→ 业务按钮调用 open()
→ 用户完成滑块验证
→ open() 返回一次性票据
→ 业务前端把票据提交给业务 API
→ 业务后端消费票据，成功后继续原业务操作
```

## 快速开始

要求 Node.js 24 或更新版本。

```bash
npm install
npm run dev
```

- 统一产品长页面：<http://127.0.0.1:3000/>
- 在线示例直接位于长页面章节：`/#examples`
- 旧 `/examples/`、`/react/` 地址仅保留跳转
- 大模型与自动化代理的部署/接入说明：[llms.txt](llms.txt)
- SDK、服务端、站点与协议的独立版本规则：[docs/VERSIONING.md](docs/VERSIONING.md)

页面顶部是固定悬浮 Header，所有导航都是同一长页面中的章节锚点。主页内置中文与英文两套界面，Header 右侧可以随时切换。首次访问按浏览器语言判断：主语言为中文（`zh`、`zh-CN`、`zh-TW` 等）时使用中文，其他语言一律使用英文；手动选择后会在当前浏览器记住选择。

生产构建：

```bash
npm run build
npm start
```

完整检查：

```bash
npm run check
```

## 自部署到自己的服务器

生产使用只需要部署图形验证服务，业务项目通过 SDK 调用它。运行时不需要公共 npm、第三方验证域名或云服务。

最快的 API-only 部署方式：

```bash
npm ci
npm run build
cp .env.example .env
# 设置 HOST=0.0.0.0、SERVE_WEB=false、CAPTCHA_SERVICE_KEY 等
npm start

curl http://127.0.0.1:3000/healthz
```

也可以用已构建的 Dockerfile：

```bash
docker build --platform linux/amd64 -t node-slider-captcha-server:1.2.0-amd64 .

docker run -d --name node-slider-captcha \
  --restart unless-stopped \
  --env-file .env \
  -p 3000:3000 \
  node-slider-captcha-server:1.2.0-amd64
```

部署模式：

| 模式 | 配置 | 用途 |
|---|---|---|
| 单机内存 | `CAPTCHA_STORE=memory` | 单实例、内网、零外部依赖 |
| 标准生产 | `CAPTCHA_STORE=redis` | 多实例、滚动升级 |
| Windows 原生服务 | `win32-x64` 发行包 + `deploy\start.cmd` | Windows x64 + Node.js 24，或注册 NSSM/WinSW |
| 独立 Docker API | 镜像默认 `SERVE_WEB=false` | 标准化部署、API-only |
| Web 静态包 + API | 静态站点 Nginx，`/api` 转发到 API | 产品站点与验证服务分开 |

推荐通过同域反向代理提供验证 API：

```text
https://app.example.com/api/*  →  http://127.0.0.1:3000
```

可选启用 Nginx 同源代理时，不需要手动编写完整配置。原生服务端发行包附带 `deploy/nginx.conf.example`，按实际修改后校验并重载：

Linux：

```bash
sudo cp deploy/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
# 修改 server_name、root（业务静态目录）和 proxy_pass
sudo nginx -t && sudo nginx -s reload
```

Windows：

```powershell
Copy-Item .\deploy\nginx.conf.example C:\nginx\conf\conf.d\captcha-app.conf
notepad C:\nginx\conf\conf.d\captcha-app.conf
C:\nginx\nginx.exe -t -p C:\nginx
C:\nginx\nginx.exe -s reload -p C:\nginx
```

Docker 部署可从仓库 `deploy/server/nginx.conf.example` 获取同一示例；Nginx 也在 `captcha-net` 时把 `proxy_pass` 改为 `http://node-slider-captcha:3000`。主页自部署选择器在“反向代理”中选择 Nginx 后才会增加复制、修改和重载步骤。

SDK 使用默认同源地址即可，不需要填写 `baseUrl`。当前服务没有内置 CORS，独立 API 域名需要由 Nginx 或网关配置允许来源。

完整的配置项、Redis、Nginx、私有图片、票据消费、升级回滚和排障见 [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md)。

## 部署 Web 站点

产品主页是纯静态 Web 包，不包含 Node.js 进程。它有两种托管方式：

1. 一体化托管：在验证服务中设置 `SERVE_WEB=true`，由 3000 端口的 Node.js 进程同时提供主页和 API，适合本地、内网和快速验收。
2. 独立托管：把 Web 发行包交给 Nginx 或其他静态站点服务器，验证 API 单独部署，适合生产环境。

### 打包 Web 发行包

```bash
npm run release:web
```

产物：

- `release/node-slider-captcha-web-1.3.0.zip`
- `release/node-slider-captcha-web-1.3.0.zip.sha256`

压缩包包含静态主页、七框架示例、浏览器 SDK、vendor SDK 下载文件，以及可直接修改的 `nginx.conf.example`。包内不包含 `.map` 文件。

### Linux + Nginx 部署

```bash
unzip node-slider-captcha-web-1.3.0.zip
sudo mkdir -p /var/www/node-slider-captcha-web
sudo cp -R node-slider-captcha-web-1.3.0/. /var/www/node-slider-captcha-web/
sudo cp node-slider-captcha-web-1.3.0/nginx.conf.example /etc/nginx/conf.d/captcha-web.conf
```

编辑 `/etc/nginx/conf.d/captcha-web.conf`：把 `server_name` 改成实际域名；静态目录默认是 `/var/www/node-slider-captcha-web`；生产 HTTPS 按示例注释配置证书。示例已经把同源 `/api/` 和 `/healthz` 转发到 `127.0.0.1:3000`，该地址必须指向已启动的验证服务。

```bash
sudo nginx -t && sudo nginx -s reload
curl -I http://captcha.example.com/
curl http://captcha.example.com/healthz
```

### Windows + Nginx 部署

```powershell
Expand-Archive .\node-slider-captcha-web-1.3.0.zip -DestinationPath C:\apps
Copy-Item C:\apps\node-slider-captcha-web-1.3.0\nginx.conf.example C:\nginx\conf\conf.d\captcha-web.conf
notepad C:\nginx\conf\conf.d\captcha-web.conf
C:\nginx\nginx.exe -t -p C:\nginx
C:\nginx\nginx.exe -s reload -p C:\nginx
Invoke-RestMethod http://captcha.example.com/healthz
```

Windows 配置中把 `root` 改为正斜杠路径，例如 `C:/apps/node-slider-captcha-web-1.3.0`，并按实际修改 `server_name`。

如果业务项目已有自己的 React/Vue 静态站点，继续使用业务项目目录作为 Nginx `root`，只需合并示例中的 `location /api/` 与 `location = /healthz`，让浏览器通过同源 `/api` 调用验证服务。这样 SDK 可以省略 `baseUrl`。如果 Nginx 与 API 容器运行在同一个 Docker 网络，把 `proxy_pass` 改为 `http://node-slider-captcha:3000`。

验收时主页静态资源和下载链接应返回 200，`/healthz` 应返回 `{"status":"ok",...}`。如果只部署静态包而没有可用的 API 代理，页面和代码仍可浏览，但右侧实时验证示例无法运行。Windows 原生 API 部署见 [deploy/server/README.md](deploy/server/README.md)，Web 包详细说明见 [deploy/web/README.md](deploy/web/README.md)。

## 支持的框架

所有适配包复用原生 `@node-slider-captcha/web-sdk` 控制器，业务契约保持一致：

| 框架/运行环境 | 包 | 状态暴露方式 | 操作入口 |
|---|---|---|---|
| 原生 JavaScript/TypeScript | `@node-slider-captcha/web-sdk` | `controller.state` + `subscribe()` | `createSliderCaptcha(config)` |
| React 18+ | `@node-slider-captcha/react` | Hook 返回的响应式 `state` | `createSliderCaptcha(config)` 返回 Hook |
| Vue 3 | `@node-slider-captcha/vue` | 只读 `Ref<SliderCaptchaState>` | Composition API composable |
| Angular 17+ | `@node-slider-captcha/angular` | 只读 `Signal<SliderCaptchaState>` | `inject()` 上下文中使用 |
| Svelte 5 | `@node-slider-captcha/svelte` | Svelte `Readable` store | `subscribe()` 与模板自动订阅 |
| SolidJS | `@node-slider-captcha/solid` | `Accessor<SliderCaptchaState>` | Signal Accessor |
| Web Components / Lit 项目 | `@node-slider-captcha/element` | `state`、`statechange`、`subscribe()` | 自定义元素 `<slider-captcha>` |

各框架的详细说明位于对应 `packages/<名称>/README.md`。

## 统一 SDK 契约

原生 JavaScript/TypeScript 是其他适配层的共同底座。完整控制器接口如下：

```ts
import { createSliderCaptcha } from "@node-slider-captcha/web-sdk";

// 默认简体中文。同域 /api 反向代理时无需 baseUrl；需要时再传 locale 或 messages。
const captcha = createSliderCaptcha();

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

// 页面卸载时
unsubscribe();
captcha.destroy();
```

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

| 成员 | 说明 |
|---|---|
| `open()` | 打开 SDK 弹层；成功后等待约 1.2 秒反馈并返回票据字符串，取消或重置返回 `null` |
| `cancel()` | 关闭界面；未提交的题目保留到下次打开 |
| `reset()` | 丢弃当前题目并在后台重新准备 |
| `state` | `preparing / ready / opening / presenting / verifying / success / error` |
| `subscribe()` | 立即收到当前状态，后续变化持续推送；返回取消订阅函数 |
| `destroy()` | 移除弹层、事件、计时器和后台实例 |

验证成功后，SDK 显示本次拖动耗时和绿色完成图标 ✔，缓冲结束后关闭弹层、交付票据并自动预热下一题。

所有 SDK 都使用自己的 Shadow DOM 弹层，不需要业务再渲染验证码组件，不需要 AppID，也不使用全局变量或 `<script>` 直链。

### 各框架的状态差异

框架适配层只改变状态如何暴露给组件：

```text
React       state 是 Hook 返回的响应式值
Vue         state 是只读 Ref
Angular     state 是只读 Signal
Svelte      state 是 Readable store
Solid       state 是 Signal Accessor，通过 state() 读取
Web Element state 通过属性、事件和 subscribe() 获取
```

`open / cancel / reset` 在所有适配包中保持相同语义。

## 国际化（i18n）

客户端 SDK 内置 `zh-CN` 和 `en` 两种语言，默认使用简体中文。`locale` 是可选配置，所有框架适配器共用同一套文案模型。`messages` 可以覆盖部分内置文案，也可以提供一套全新的语言。

```ts
const captcha = createSliderCaptcha();                    // 默认 zh-CN
const english = createSliderCaptcha({ locale: "en" });   // 内置英文
```

### 可翻译字段

`SliderCaptchaMessages` 定义了全部界面文案。使用 `messages` 可以只覆盖需要的字段，其余字段继续使用 `locale` 对应的默认文案：

| 字段 | 用途 |
|---|---|
| `widgetLabel` | 组件区域和无障碍名称 |
| `dialogLabel` | 弹层对话框的无障碍名称 |
| `closeLabel` | 关闭弹层按钮的无障碍标签和悬停提示 |
| `title` | 卡片标题，例如“拖动滑块完成拼图” |
| `refreshLabel` | 刷新按钮的无障碍标签和标题 |
| `loading` | 后台生成、加载题目 |
| `dragHint` | 初始拖动提示 |
| `dragging` | 正在拖动时的提示 |
| `verifying` | 服务端校验中提示 |
| `success` | 通用成功提示 |
| `successTimed(durationMs)` | 成功耗时文案，参数是本次拖动耗时毫秒数 |
| `rejected` | 滑块未对齐提示 |
| `retrying` | 对齐失败后自动换题提示 |
| `expired` | 题目过期提示 |
| `loadError` | 题目加载失败提示 |
| `verifyError` | 校验服务失败提示 |
| `rateLimited` | 请求被限流提示 |
| `ticketExpired` | 成功票据过期提示 |
| `backgroundAlt` | 背景图替代文本 |
| `pieceAlt` | 拼图块替代文本 |
| `sliderLabel` | 滑块的无障碍标签 |
| `expiresIn(seconds)` | 有效期倒计时格式，参数为剩余秒数 |
| `dragValue(percent)` | 滑块拖动百分比无障碍文本 |

### 局部覆盖或品牌文案

在已有语言上覆盖少量文案：

```ts
const captcha = createSliderCaptcha({
  locale: "en",
  messages: {
    title: "Confirm you are human",
    dragHint: "Slide the piece into the gap",
    successTimed: (durationMs) => `Verified in ${(durationMs / 1000).toFixed(1)}s`,
    expiresIn: (seconds) => `Valid for ${seconds}s`,
  },
});
```

React 等框架适配器的初始化配置使用相同的 `locale` 与 `messages`：

```ts
const useSliderCaptcha = createSliderCaptcha({
  locale: "zh-CN",
  messages: {
    title: "请完成安全验证",
    dragHint: "拖动拼图，让缺口完整显示",
  },
});
```

### 新增一种语言

当前 `locale` 的内置值只有 `zh-CN` 和 `en`。要提供其他语言，可以导入 `SliderCaptchaMessages` 类型，按完整结构提供一整套文案，不设置不受支持的内置 `locale`：

```ts
import {
  createSliderCaptcha,
  type SliderCaptchaMessages,
} from "@node-slider-captcha/web-sdk";

const customMessages: SliderCaptchaMessages = {
  widgetLabel: "Human verification",
  dialogLabel: "Human verification dialog",
  closeLabel: "Close verification",
  title: "Complete the puzzle",
  refreshLabel: "New challenge",
  loading: "Preparing challenge…",
  dragHint: "Drag the slider to the right",
  dragging: "Keep dragging to cover the gap",
  verifying: "Verifying…",
  success: "Verification passed",
  successTimed: (ms) => `Verified in ${(ms / 1000).toFixed(1)}s`,
  rejected: "Not aligned. Please try again.",
  retrying: "Loading another challenge…",
  expired: "Challenge expired",
  loadError: "Could not load challenge",
  verifyError: "Verification service unavailable",
  rateLimited: "Too many attempts",
  ticketExpired: "Verification expired. Please try again.",
  backgroundAlt: "Captcha background",
  pieceAlt: "Puzzle piece",
  sliderLabel: "Drag to align puzzle piece",
  expiresIn: (seconds) => `${seconds}s remaining`,
  dragValue: (percent) => `${percent}% dragged`,
};

const captcha = createSliderCaptcha({ messages: customMessages });
```

框架适配包同样导出 `SliderCaptchaMessages` 类型：

```ts
import type { SliderCaptchaMessages } from "@node-slider-captcha/react";
// 也可从 vue、angular、svelte、solid、element 包导入
```

如果自定义语言只提供了部分字段，缺失字段会回落到默认 `zh-CN` 文案，因此完整的新增语言应提供全部字段。`locale` 在创建实例时确定，当前不支持运行时热切换；需要切换语言时销毁旧实例并使用新配置创建。

高级场景可以从 `@node-slider-captcha/web-sdk` 导入 `resolveMessages(locale?, overrides?)`，得到合并后的完整文案对象。Web Component 通过元素的 `locale` 属性选择内置语言，或给元素分配 `messages` 属性提供覆盖和自定义语言，例如 `element.messages = customMessages`。

## 客户端 SDK 多类型交付

客户端 SDK 以 npm 包和浏览器 JS SDK 两种形态交付，当前状态如下。

### npm 包

以下七个包的官方 npm 当前版本为 `1.2.1`。六个适配包的旧 `1.2.0` 已删除；`web-sdk@1.2.0` 因 npm 依赖政策限制已标记为弃用，请使用 `1.2.1`：

```text
@node-slider-captcha/web-sdk    原生 JavaScript/TypeScript 核心
@node-slider-captcha/react      React Hook 与弹层
@node-slider-captcha/vue        Vue 3 composable
@node-slider-captcha/angular    Angular Signal 服务
@node-slider-captcha/svelte     Svelte 5 store 适配
@node-slider-captcha/solid      SolidJS Signal 适配
@node-slider-captcha/element    Web Components
```

业务项目直接安装核心包和需要的适配包，例如：

```bash
npm install @node-slider-captcha/web-sdk @node-slider-captcha/react
```

其他框架把第二个包替换为 `@node-slider-captcha/vue`、`@node-slider-captcha/angular` 等即可。

如需离线 `.tgz` 或上传企业私有 registry，可通过 `npm pack` 生成各包 tarball。

维护者登录官方 npm 后，可通过项目脚本发布后续版本：

```bash
npm run publish_2_npm -- --dry-run
npm run publish_2_npm
```

脚本按依赖顺序发布，自动跳过已经发布的版本；Security Key 验证由 npm 打开浏览器完成。

### JS SDK 直接下载

当前站点提供的 `node-slider-captcha-react-vendor-1.2.1.zip` 是 React 适配器的直接复制版，位置为：

```text
/downloads/node-slider-captcha-react-vendor-1.2.1.zip
release/vendor/slider-captcha/
```

它包含 ESM、source map、自包含 TypeScript 类型、manifest 和接入说明，解压后把整个目录放入 React 项目即可使用，不依赖 npm 账号或公共 CDN。

其他框架适配器目前通过 workspace 包及各自 `dist/` 构建产物交付；后续可按相同 vendor 方式扩展独立 ZIP。

重新生成当前 JS SDK 下载物：

```bash
npm run release:sdk:vendor
```

## 在线示例

产品主页 `/` 是唯一的统一长页面。固定悬浮 Header 的导航全部是页面章节锚点：产品能力、支持框架、在线示例、国际化、接入流程、自部署、交付下载。

`#examples` 是“左侧完整代码、右侧实时运行”的双栏工作台：

- 顶部选择原生 JavaScript、React、Vue 3、Angular、Svelte 5、SolidJS、Web Components。
- 左侧展示当前框架完整业务源码、文件名和包名。
- 右侧加载当前框架真实适配包，可实际打开弹层、滑动、取得票据并提交 `/api/demo/action`。
- 同一时间只挂载当前框架实例，切换时销毁旧实例。
- Angular 等较大依赖按需加载。
- 主页支持中文与英文切换，并同步翻译标题、说明、部署步骤、代码注释、运行面板和验证弹层；首次访问时中文浏览器使用中文，其他语言一律回落到英文。
- 中文主页的在线示例沿用 SDK 默认的 `zh-CN`，不额外填写 `locale`；英文主页的源码示例和在线实例显式使用 `locale: "en"`，切换语言后代码面板和运行实例会一起更新。
- `#i18n` 说明区的内置语言和局部覆盖代码也会跟随当前语言：中文页显示 `locale: "zh-CN"` 与中文覆盖文案，英文页显示 `locale: "en"` 与英文覆盖文案。

站点语言探测只属于产品主页行为，不改变 SDK 的公开契约：SDK 在未传 `locale` 时仍默认 `zh-CN`。需要英文界面的业务项目应显式传入 `locale: "en"`。

在线示例源码位于 `examples/site`。单独开发站点：

```bash
npm run dev:site
```

该命令在 5175 端口启动 Vite，并把 `/api` 代理到 3000 端口的验证服务。

## 服务端 API

### `POST /api/captcha/slider`

创建题目，空请求体。返回带缺口背景、透明拼图、画布/拼图尺寸和有效期，不返回目标进度。

### `POST /api/captcha/slider/verify`

提交 `challengeId`、`progressBps` 和可选轨迹。成功返回一次性 `ticket` 及有效期。

### `POST /api/captcha/tickets/consume`

服务间票据消费接口。请求头携带 `X-Captcha-Service-Key`，请求体为 `{ "ticket": "..." }`。成功返回 `{"ok":true}`，无效、过期、重放或作用域不符返回 `{"ok":false,"code":"TICKET_REJECTED"}`。

### `POST /api/demo/action`

在线示例使用的通用业务接口。首次消费票据返回成功，同一票据重复使用返回 401。真实项目中，业务后端先消费票据，再执行原来的受保护业务操作。

## 业务后端接入

业务前端把 `open()` 返回的票据提交给自己的业务 API；业务后端必须在服务端消费票据，再决定是否执行业务动作：

> 说明：`captchaTicket` 是业务接口的示例字段名，可以按项目改成任意名称。图形验证服务自身的消费请求体字段固定为 `ticket`。

```ts
app.post("/api/business-action", async (request, reply) => {
  const { resourceId, captchaTicket } = request.body;

  if (!resourceId) {
    return reply.code(400).send({ ok: false, code: "INVALID_RESOURCE" });
  }
  if (!captchaTicket) {
    return reply.code(401).send({ ok: false, code: "CAPTCHA_REQUIRED" });
  }

  const response = await fetch(
    `${process.env.CAPTCHA_SERVICE_URL ?? "http://127.0.0.1:3000"}/api/captcha/tickets/consume`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Captcha-Service-Key": process.env.CAPTCHA_SERVICE_KEY!,
      },
      body: JSON.stringify({ ticket: captchaTicket }),
      signal: AbortSignal.timeout(3000),
    },
  );
  const result = await response.json();

  if (!result.ok) {
    return reply.code(401).send({ ok: false, code: "CAPTCHA_REQUIRED" });
  }

  // 只有票据消费成功后才执行原业务。
  return { ok: true, result: await performProtectedAction(resourceId) };
});
```

Python 业务后端直接使用标准库调用同一 REST 接口，不需要额外 SDK：

```python
import json
import os
import urllib.error
import urllib.request

def consume_ticket(ticket: str) -> bool:
    request = urllib.request.Request(
        f"{os.environ.get('CAPTCHA_SERVICE_URL', 'http://127.0.0.1:3000')}/api/captcha/tickets/consume",
        data=json.dumps({"ticket": ticket}).encode("utf-8"),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "X-Captcha-Service-Key": os.environ["CAPTCHA_SERVICE_KEY"],
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=3) as response:
            return json.load(response).get("ok") is True
    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError):
        return False
```

完整的数据结构、错误处理和 Node.js/Python 示例见 [docs/BACKEND_INTEGRATION.md](docs/BACKEND_INTEGRATION.md)。前端涉及的自动接口、业务请求和票据响应结构见 [docs/FRONTEND_INTEGRATION_API.md](docs/FRONTEND_INTEGRATION_API.md)。

## 存储与部署

默认 `CAPTCHA_STORE=memory`，无需 Redis、数据库或外部网络。进程重启会丢失尚未完成的题目，适合单个生产实例、内网和本地使用。多实例部署可切换 `CAPTCHA_STORE=redis`。

配置参考 `.env.example`：

| 变量 | 默认值 | 说明 |
|---|---:|---|
| `HOST` | `127.0.0.1` | 监听地址；容器使用 `0.0.0.0` |
| `PORT` | `3000` | HTTP 端口 |
| `SERVE_WEB` | `true` | 是否由该进程托管 Web 静态页面；纯 API 部署设为 `false` |
| `CAPTCHA_TTL_SECONDS` | `90` | 题目有效期 |
| `TICKET_TTL_SECONDS` | `60` | 票据有效期 |
| `CAPTCHA_TOLERANCE_PX` | `4` | 原图坐标系容差 |
| `CAPTCHA_STORE` | `memory` | `memory` 或 `redis` |
| `REDIS_URL` | `redis://127.0.0.1:6379` | Redis 模式连接地址 |
| `CAPTCHA_ASSETS_DIR` | `assets/backgrounds` | 私有背景图片目录 |
| `CAPTCHA_SERVICE_KEY` | 本地开发默认值 | 服务间消费票据使用的安装密钥 |
| `CAPTCHA_TICKET_SCOPE` | `demo:action` | 当前签发与消费票据的业务作用域 |

## 项目结构

```text
src/                          Node.js 验证服务、挑战、票据和 Redis 适配
packages/web-sdk/             框架无关的原生 Web SDK 与弹层控制器
packages/react/               React Hook 适配器
packages/vue/                 Vue 3 适配器
packages/angular/             Angular 适配器
packages/svelte/              Svelte 5 适配器
packages/solid/               SolidJS 适配器
packages/element/             Web Components 适配器
examples/site/                统一产品长页面与七框架实时示例源码
public/index.html             唯一产品长页面构建产物
public/site-assets/           长页面脚本、样式和按需加载的框架示例
public/sdk/                   原生 Web SDK 的浏览器构建
public/downloads/             当前 SDK 下载与校验文件
public/examples/、public/react/  仅用于旧地址跳转
deploy/                       Web 与原生/Docker 服务端部署模板
scripts/                      构建与参数化发行脚本
docs/FRONTEND_INTEGRATION_API.md  前端涉及的接口与数据结构
docs/BACKEND_INTEGRATION.md       业务后端票据消费指南
docs/VERSIONING.md                SDK、服务端、站点与协议版本规则
llms.txt                      给大模型和自动化代理的产品操作说明
test/                         服务端图片、状态机和 HTTP 测试
docs/                         产品、交付、部署和框架文档
```

## 构建与检查

```bash
npm run build:sdks       # Web SDK + React SDK
npm run build:adapters   # Vue、Angular、Svelte、Solid、Web Components
npm run build:site       # 统一长页面 → public/index.html + public/site-assets
npm run build            # 全部构建
npm run check            # 所有类型检查和自动测试
```

## 产品发行包

按需要的产品单独打包，参数决定目标：

```bash
npm run release:sdk:vendor
npm run release:web
npm run release:server:native -- --target linux-x64
npm run release:server:native -- --target linux-arm64
npm run release:server:native -- --target win32-x64
npm run release:server:docker -- --platform linux/amd64
npm run release:server:docker -- --platform linux/arm64
```

Web、原生服务端和 Docker 离线发行包由独立脚本生成到本地 `release/`；该目录不进入 Git 源码提交。完整参数、支持平台、产物名称、校验和部署方式见 [docs/PRODUCT_DELIVERY.md](docs/PRODUCT_DELIVERY.md)。
