# Node.js 滑块验证码完整方案

## 1. 目标与范围

本项目实现一种自托管滑块拼图验证码：背景图中有一个随机缺口，用户水平拖动拼图块覆盖缺口。第一版只处理横向滑块，不包含旋转、文字点选、轨迹风控模型或前端框架绑定。

设计目标：

- 后端、图片生成和演示前端全部使用 Node.js/TypeScript；
- 单机无需 Redis 即可完整运行；多实例时可切换共享存储；
- 服务端只保存归一化答案，不依赖浏览器 CSS 像素；
- 错误、过期、重复验证使用相同响应，题目最多校验一次；
- 成功票据一次有效、有期限、绑定业务作用域；
- 图片不能从公开固定答案中直接读取目标位置。

非目标：把滑块当作强身份认证。它是一层摩擦，不能替代业务风控。

## 2. 总体架构

```mermaid
flowchart LR
  B[浏览器滑块组件] -->|POST 创建题目| A[Fastify API]
  A --> S[CaptchaService]
  S --> G[SliderImageGenerator]
  G --> P[BackgroundPool + sharp]
  S -->|保存 challenge| D[(Memory 或 Redis)]
  B -->|提交 progressBps| A
  A --> S
  S -->|原子 consume| D
  S -->|成功签发 ticket| D
  B -->|提交 ticket| BIZ[业务接口]
  BIZ -->|consumeTicket + scope| S
```

主要模块：

| 模块 | 文件 | 职责 |
|---|---|---|
| 配置 | `src/config.ts` | 校验环境变量和边界值 |
| 图片生成 | `src/captcha/generator.ts` | 随机选进度、生成缺口和透明拼图 |
| 背景池 | `src/captcha/background-pool.ts` | 加载私有图片并统一裁切；无资源时使用内置插画 |
| 形状 | `src/captcha/shapes.ts` | 60×60 画布内的 SVG 蒙版 |
| 业务状态机 | `src/captcha/service.ts` | 出题、一次性校验、票据签发与消费 |
| 存储 | `memory-store.ts` / `redis-store.ts` | 挑战和票据的 TTL、原子消费 |
| API | `src/routes/captcha.ts` | JSON Schema 校验、限流、演示业务接口 |
| Web SDK | `packages/web-sdk/src/` | 模块化界面、Pointer/键盘拖动、状态机、重试、票据回调、主题与类型 |
| 演示宿主 | `public/app.js` | 通过 `import` 调用 SDK，仅处理业务票据演示 |

## 3. 归一化进度：唯一答案坐标

所有几何量分成三个空间：

1. **原图空间**：画布 `W=320, H=200`，拼图块 `P=60`。
2. **显示空间**：画布在页面上的 CSS 宽度可能是 320、350 或任意响应式宽度。
3. **轨道空间**：滑动条的可用行程与画布宽度完全无关，还会随容器宽度变化。

令归一化进度 `s ∈ [0,1]`：

```text
滑块可用行程 maxThumb = track.clientWidth - thumb.offsetWidth
拼图逻辑行程 logicalTravel = canvas.width - piece.width

thumbOffset = s × maxThumb
pieceLeftCSS = s × logicalTravel × displayScale
displayScale = stage.clientWidth / canvas.width
```

服务端用整数万分比表示进度：

```text
progressBps = round(s × 10000)，范围 0～10000
targetProgressBps ∈ [1600, 8400]
gapLeft = round(targetProgressBps / 10000 × logicalTravel)
toleranceBps = round(tolerancePx / logicalTravel × 10000)
```

前端只需要上报 `progressBps`。浏览器缩放、Retina 像素比、轨道宽度变化和图片响应式宽度均不会改变答案。前端视觉位置也由同一个 `progressBps / 10000` 算出，因此提交值与画面不会出现两套换算。

前置条件是线性映射并保持背景画布宽高比。若使用 `object-fit: cover` 裁切背景却不修正拼图坐标，视觉关系和进度会分离。当前页面让背景填满固定比例舞台，舞台变化时由 `ResizeObserver` 重算所有显示尺寸。

### 为什么不能把所有题目的滑块位置设成同一个常数

同一道题在任意设备上的正确进度相同，这来自归一化。若所有题都把 `targetProgressBps` 固定为例如 `6000`，缺口也必须每次都出现在相同的横向比例，用户或脚本记住一次后就能一直通过。因此每道题必须用密码学随机源重新选择目标进度，`expectedProgress` 只在单道题的生命周期内固定。

## 4. 图片生成

`SliderImageGenerator` 的步骤：

1. 从 `BackgroundPool` 取一张 `320×200` 背景。私有目录存在图片时优先随机选私有图片；否则选一张内置程序化插画。
2. 用 `crypto.randomInt` 选择目标进度、拼图纵向位置和蒙版。目标横向范围为 16%～84%，避免贴边；纵向保留 12px 边距。
3. 将背景的缺口区域裁成 `60×60`。用 `sharp` 和白色透明 SVG 蒙版执行 `dest-in`，得到带 Alpha 通道的拼图 PNG。
4. 用同一路径的黑色半透明蒙版合成到背景缺口处，输出 WebP。
5. 在服务端记录目标进度和容差，响应只发带缺口背景、拼图、画布尺寸、拼图初始纵向位置和有效期。

当前内置 5 种形状和 12 个插画主题。每次出题从 12 套背景中随机选择一套，再叠加随机的拼图形状与缺口位置；主题图片首次使用后缓存。生产环境应准备自己的图片池：私有、题材多样、细节较丰富、色彩和纹理分布均匀，避免纯色天空或纯黑区域成为唯一缺口。

生成图片本身不足以抵抗图像识别。缺口是一块明显的暗色蒙版，视觉模型或模板匹配仍可能定位它。随机化进度、形状、纵向位置和图片增加的是成本；安全收益主要来自一次性挑战、限流和业务风控。

## 5. 数据模型与原子性

### 挑战记录

```ts
type SliderChallengeRecord = {
  targetProgressBps: number;
  toleranceBps: number;
  canvasWidth: number;
  canvasHeight: number;
  pieceWidth: number;
  pieceHeight: number;
  pieceTop: number;
  issuedAt: number;
  expiresAt: number;
};
```

### 票据记录

```ts
type TicketRecord = {
  scope: string;       // 例如 login:alice 或 password-reset:challenge-id
  expiresAt: number;
};
```

### 内存存储

`MemoryCaptchaStore` 使用两个 `Map`。`consumeChallenge` 和 `consumeTicket` 都先删除条目再检查期限，因此 Node 单线程事件循环内不存在两个请求同时取到同一答案的窗口。后台清扫器每 30 秒删除过期条目，定时器调用 `unref()`，不会阻止进程退出。

限制：只在单个进程内有效；重启丢失未完成题目和票据；不能水平扩容。

### Redis 存储

键格式：

```text
slider-captcha:challenge:{challengeId}   TTL = 题目有效期
slider-captcha:ticket:{ticket}           TTL = 票据有效期
```

读取并删除使用 Redis 6.2+ 的 `GETDEL`。两个并发请求只有一个能拿到值。Redis 负责过期清理，不需要扫描。

### 选择建议

| 场景 | 存储 | 说明 |
|---|---|---|
| 本地、内部工具、单实例演示 | memory | 零外部服务 |
| 单个正式实例，可接受重启丢题 | memory | 用户重新加载即可 |
| 多实例、滚动发布、需要共享状态 | Redis | 所有实例必须使用同一 Redis 和前缀 |

## 6. 校验协议与状态机

### 创建：`POST /api/captcha/slider`

响应字段：

| 字段 | 含义 |
|---|---|
| `challengeId` | 24 字节密码学随机 ID，Base64URL |
| `background` | `data:image/webp;base64,...`，已包含暗色缺口 |
| `piece` | `data:image/png;base64,...`，透明拼图块 |
| `canvas` | 原图逻辑宽高 |
| `pieceBox` | 拼图尺寸及初始 `top` |
| `expiresInMs` | 题目有效期 |

图片使用 Data URI 是为了让示例单请求即可运行；高流量场景可以改为带一次性 ID 的二进制接口，减少 Base64 约 33% 的体积膨胀。

### 校验：`POST /api/captcha/slider/verify`

JSON Schema 先约束：`challengeId` 长度和字符集、`progressBps` 为 0～10000 整数、轨迹最多 80 个点、所有数字均有上下界。非法 JSON 返回 400，并且不会消费题目。

通过 Schema 后：

1. 服务层再次验证 ID 和进度；
2. 原子消费题目，拿不到或已过期则拒绝；
3. 计算 `abs(progressBps - targetProgressBps)`；
4. 超过 `toleranceBps` 则拒绝；
5. 成功生成 32 字节随机票据，写入存储并返回。

一次错误后题目被删除，前端自动换题。错误、过期、重放统一返回 `CAPTCHA_REJECTED`，减少答案探测信息。

容差默认原图 4px。`logicalTravel=260` 时 `toleranceBps=154`，即约 ±1.54% 的进度。若将容差调大，需要同步评估单位时间通过概率与限流阈值。

### 消费：业务接口内部调用

```ts
const accepted = await captchaService.consumeTicket(ticket, "login:alice");
if (!accepted) throw new UnauthorizedError("captcha ticket rejected");
// 只有这里才真正执行登录、注册、发帖等动作
```

`POST /api/demo/action` 仅用于演示：第一次返回 200，第二次返回 401。生产代码不应暴露通用“兑换票据”接口，而应让每个业务动作调用 `consumeTicket(ticket, 固定作用域)`。

票据作用域应包含动作，必要时包含目标账号或业务对象。登录接口只接受 `login:<account>`，发帖接口只接受 `post:<draftId>`，避免一类动作签发的票据被另一类接口使用。

## 7. 前端交互

浏览器能力集中在 `packages/web-sdk`。宿主通过 ESM `import` 或 CommonJS `require` 导入 `createSliderCaptcha`，传入容器和回调即可；SDK 不注册全局变量，也不要求直接引入脚本。界面放在 Shadow DOM 中，通过 CSS 自定义属性和 `::part()` 提供主题能力。`public/app.js` 仅是调用 SDK 的宿主示例。

SDK 使用原生 Pointer Events，因此鼠标、触摸和触控笔统一处理：

- `pointerdown`：记录指针 ID、起点、单调时钟；调用 `setPointerCapture`，即使手指或鼠标移出滑块也能持续收到事件。
- `pointermove`：`dx / maxThumb` 得到进度，钳制到 `[0,1]`，更新 `progressBps`、滑块和拼图。
- `pointerup`：释放捕获，提交最终进度、总时长和最多 79 个轨迹点。
- `pointercancel`：取消本次拖动并复位。
- 键盘：方向键微调 1%，`Shift` 每次 5%，`Home/End` 到两端，Enter 或空格提交。
- `ResizeObserver`：窗口或轨道尺寸变化时按当前进度重新映射像素。

SDK 提供 `onSuccess`、`onFailure`、`onError`、`onStateChange` 回调和 `waitForTicket()`。普通对齐失败默认自动换题；网络错误、限流和票据过期映射为稳定的 `SliderCaptchaError.code`。`refresh()` 会中止在途请求并清理旧票据，`destroy()` 会释放事件、计时器、观察器和等待中的 Promise。完整接入方式见 `packages/web-sdk/README.md`。

轨迹只记录 `(p: progressBps, t: elapsedMs)`，开销小且不包含页面坐标。当前版本不因轨迹启发式直接拒绝用户，因为机器人可以伪造，而过于严格的规则会误伤辅助技术用户。后续可把轨迹作为风险评分输入，与 IP、账号和设备信号组合。

## 8. 安全分析

### 已覆盖

- **答案不下发**：响应中没有目标进度、容差或原图；答案只存在服务端。
- **不可预测**：挑战 ID、票据和随机位置使用 `node:crypto`，不使用 `Math.random`。
- **防并发重放**：内存删除与 Redis `GETDEL` 是原子消费点。
- **防失败重试**：一次失败即销毁题目，只允许重新出题。
- **短期有效**：题目默认 90 秒，票据默认 60 秒。
- **票据限定用途**：票据存储 scope，消费时同时检查。
- **接口限流**：创建默认每 IP 每分钟 30 次，校验 12 次，演示动作 30 次；响应头 `Cache-Control: no-store`。
- **输入边界**：Fastify JSON Schema 限制字段、类型、范围、字符串长度和轨迹数量。
- **无原生坐标依赖**：归一化进度避免响应式布局和 DPR 造成的误判。

### 已知边界

- **图像识别**：缺口通常比周围暗，计算机视觉可以估计位置。`sharp` 生成形状和干扰只能增加成本。
- **脚本伪造**：攻击者可以直接提交任意 `progressBps`，不需要真的拖动；每次随机答案加一次性消费使单次命中率约等于容差窗口占比。默认允许区间为 1600～8400、容差 ±154，单次随机命中约 `2×154/6801≈4.5%`，所以必须限流。
- **分布式限流**：`@fastify/rate-limit` 当前代码使用每进程内存计数。多实例部署应在网关统一限流，或给插件配置共享 Redis 存储。题目共享存储与限流存储是两件独立的事。
- **专业打码与人工打码**：可以通过真人、打码平台或更复杂模型绕过，任何公开可访问的自托管滑块都无法单独抵御。
- **DoS 成本**：每道题都有图片合成成本。创建接口限流、CDN/WAF、图片池缓存和按账号/IP 配额都很重要。
- **XSS/CSRF**：静态页面不插入服务端返回的 HTML；若嵌入已有站点，应遵守站点 CSP，并让业务动作原本的 CSRF 防护继续生效。
- **内置插画公开**：只用于演示。正式部署应使用私有背景图片池。

## 9. 运维与部署

### 单实例

```bash
npm ci
npm run build
npm start
```

默认监听 `127.0.0.1:3000`。反向代理终止 HTTPS，再转发到本进程。健康检查使用 `GET /healthz`。

### 多实例

1. 部署 Redis 6.2+，开启持久连接和合适的超时；
2. 所有实例设置相同 `CAPTCHA_STORE=redis`、`REDIS_URL` 和代码内前缀；
3. 在网关按真实客户端 IP 限流，或把 `@fastify/rate-limit` 配置为 Redis 共享存储；
4. 票据 scope 在业务层统一约定；
5. 监控 Redis 连接错误、创建题目延迟、验证成功/失败比、429 比例和图片生成耗时。

Redis 不可用时，创建和校验应失败关闭而不是退化成可绕过校验。进程收到 SIGINT/SIGTERM 时调用 `app.close()`，关闭 Redis 连接后退出。

### 容量

每道题要生成一个蒙版、一次裁剪、一次透明合成和一次背景合成。当前 `sharp` 缓存程序化背景，私有图片在启动时统一缩放并保存在内存，单题只做小图操作。图片池越大，启动内存越高；可以改为预生成缩略图并流式读取。Redis 中每题只存一个小于 300 字节的 JSON，TTL 自动回收。

## 10. 验证策略

已实现的自动检查：

- 图片测试：输出为 WebP/PNG、尺寸为 320×200 与 60×60、拼图有透明与不透明像素、响应不含答案字段；
- 服务测试：错误后不能重试、容差边界、票据 scope、票据单次消费、题目和票据过期；
- HTTP 测试：创建、错误拒绝、重用拒绝、正确通过、票据首次成功与二次 401、非法载荷 400 且不消费题目；
- 构建检查：`tsc` 严格类型检查。

上线前还应增加：真实浏览器 E2E、移动端触摸、不同 DPR 与缩放、反向代理真实 IP 限流、Redis 故障恢复、并发同题只成功一次的压测。

## 11. 演进路线

1. 接入正式图片池，压缩后输出合适的 WebP/PNG 质量；
2. 将创建接口改为二进制图片 URL，减少 Data URI 开销；
3. 多实例时启用共享限流，并接入网关/WAF；
4. 轨迹作为风险特征，评分只决定是否加验，不单独决定拒绝；
5. 为无障碍提供音频验证码、邮箱验证码等替代路径；
6. 根据实际攻击数据调整容差、题目寿命、限流和图片干扰强度。
