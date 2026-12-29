export type SiteLocale = "zh-CN" | "en";

const STORAGE_KEY = "node-slider-captcha.site.locale";

const ZH_UI = {
  "meta.title": "Node Slider Captcha · 自托管图形验证",
  "meta.description": "可私有部署、无 AppID、支持原生 JavaScript、React、Vue、Angular、Svelte、Solid 与 Web Components 的滑块验证服务",
  "aria.home": "Node Slider Captcha 首页",
  "aria.nav": "页面章节导航",
  "aria.language": "切换页面语言",
  "nav.features": "产品能力",
  "nav.frameworks": "支持框架",
  "nav.examples": "在线示例",
  "nav.i18n": "国际化",
  "nav.flow": "接入流程",
  "nav.deploy": "自部署",
  "nav.delivery": "交付下载",
  "hero.badge": "自托管 · 多框架 SDK",
  "hero.title": "把图形验证，<br /><em>留在自己的<br />服务器上。</em>",
  "hero.lead": "为现有前端项目准备的滑块验证服务与多框架 SDK。部署一次，用原生 JavaScript 或熟悉的框架封装调用 <code>open()</code>，再用一个一次性票据接入原来的业务接口。",
  "hero.cta": "直接运行多框架示例",
  "hero.proof.deps.value": "0",
  "hero.proof.deps.label": "外部运行依赖",
  "hero.proof.appid.value": "无需",
  "hero.proof.appid.label": "AppID / 厂商账号",
  "hero.proof.ticket.value": "1 个",
  "hero.proof.ticket.label": "不透明一次性票据",
  "aria.heroVisual": "React SDK 使用示例",
  "hero.code": [
    '<span class="c-muted">// 配置一次，返回 Hook；中文页面使用 SDK 默认的 zh-CN</span>',
    '<span class="c-key">export const</span> useSliderCaptcha =',
    '  <span class="c-fn">createSliderCaptcha</span>();',
    '',
    '<span class="c-muted">// 业务组件内</span>',
    '<span class="c-key">const</span> { open, cancel, reset, state } = <span class="c-fn">useSliderCaptcha</span>();',
    '',
    '<span class="c-key">const</span> ticket = <span class="c-key">await</span> <span class="c-fn">open</span>();',
    '<span class="c-muted">// 业务接口字段名可自定义，示例使用 captchaToken</span>',
    '<span class="c-key">await</span> <span class="c-fn">submitBusinessAction</span>({ captchaToken: ticket });',
  ].join("\n"),
  "hero.status.preload": "SDK 在后台准备题目",
  "hero.status.modal": "弹层由 SDK 管理",
  "aria.features": "产品特点",
  "feature.1.title": "自托管运行",
  "feature.1.text": "服务、SDK、图片与状态都在自己的服务器，不再等待第三方域名或外链恢复。",
  "feature.2.title": "本地零标识",
  "feature.2.text": "单租户部署不需要 AppID、SceneID 或厂商应用凭证，安装后即可接入多个项目。",
  "feature.3.title": "多框架 SDK",
  "feature.3.text": "原生 JavaScript、React、Vue、Angular、Svelte、Solid 与 Web Components 共用同一套控制器契约。",
  "feature.4.title": "一个票据交接",
  "feature.4.text": "滑动成功后得到票据；业务接口消费成功后，继续执行原来的受保护业务操作。",
  "frameworks.eyebrow": "第一轮框架支持",
  "frameworks.title": "一套验证内核，<br />七种前端接入方式。",
  "frameworks.lead": "框架只决定如何暴露响应式状态。图片生成、滑块弹层、重试、成功耗时、绿色完成图标、一次性票据与下一题预热全部复用同一个核心实现。",
  "framework.vanilla.badge": "库无关",
  "framework.vanilla.title": "原生 JavaScript",
  "framework.vanilla.text": "<code>createSliderCaptcha(config)</code> 返回控制器，使用 <code>open()</code> 与 <code>subscribe()</code>。",
  "framework.react.badge": "已有示例",
  "framework.react.title": "React",
  "framework.react.text": "工厂方法返回 Hook，解构 <code>{ open, cancel, reset, state }</code>，无需 Provider。",
  "framework.vue.badge": "Vue 3",
  "framework.vue.title": "Vue 3",
  "framework.vue.text": "Composition API composable，状态为只读 <code>Ref</code>，模板自动解包。",
  "framework.angular.badge": "17+",
  "framework.angular.title": "Angular",
  "framework.angular.text": "在注入上下文中使用，状态为只读 <code>Signal</code>，由 <code>DestroyRef</code> 自动清理。",
  "framework.svelte.badge": "Svelte 5",
  "framework.svelte.title": "Svelte 5",
  "framework.svelte.text": "返回操作函数与标准 <code>Readable</code> store，可使用 <code>$captchaState</code> 订阅。",
  "framework.solid.badge": "Signals",
  "framework.solid.title": "SolidJS",
  "framework.solid.text": "<code>state</code> 是 Signal Accessor，保持细粒度响应式与服务端渲染安全。",
  "framework.element.badge": "Web Component",
  "framework.element.title": "Web Components",
  "framework.element.text": "通过模块导入注册 <code>&lt;slider-captcha&gt;</code>，支持事件与方法调用，可用于 Lit 等项目。",
  "frameworks.contract.label": "统一业务契约",
  "frameworks.contract.note": "同一服务端 · 同一票据协议 · 同一交互体验",
  "examples.eyebrow": "可运行的多框架在线示例",
  "examples.title": "左边看完整代码，<br /><em>右边直接验证。</em>",
  "examples.lead": "选择一个框架，左侧展示当前接入方式的完整业务源码，右侧同时加载对应框架的真实适配包。点击按钮会打开同一个验证弹层，并把一次性票据提交给业务接口。",
  "aria.examplesWorkbench": "多框架代码与实时运行示例",
  "aria.chooseFramework": "选择框架",
  "aria.codePane": "当前框架完整代码",
  "aria.runtimePane": "当前框架实时运行结果",
  "examples.live": "实时运行",
  "i18n.eyebrow": "国际化 i18n",
  "i18n.title": "中文、英文开箱即用，<br /><em>文案也能按项目覆盖。</em>",
  "i18n.lead": "<code>locale</code> 是可选项，默认 <code>zh-CN</code>，内置 <code>zh-CN</code> 与 <code>en</code>；不配置也能直接使用。需要品牌文案或其他语言时，通过同一个 <code>messages</code> 配置覆盖或补充。示例会根据当前页面语言填写 <code>locale</code>：中文页使用 <code>zh-CN</code>，英文页使用 <code>en</code>。",
  "i18n.builtin.tag": "内置语言",
  "i18n.builtin.title": "默认中文，也可一行切换英文",
  "i18n.builtin.text": "全部框架适配器共用同一套文案。标题、拖动提示、校验状态、成功耗时、失败与限流提示、倒计时和无障碍名称都会随语言切换。",
  "i18n.code.builtin": [
    "// 当前中文页面使用 zh-CN；locale 可省略，默认就是 zh-CN",
    'const captcha = createSliderCaptcha({ locale: "zh-CN" });',
    "",
    "// 需要切换英文时",
    'const english = createSliderCaptcha({ locale: "en" });',
  ].join("\n"),
  "i18n.override.tag": "局部覆盖",
  "i18n.override.title": "保留内置语言，只替换需要的字段",
  "i18n.override.text": "<code>messages</code> 接收 <code>Partial&lt;SliderCaptchaMessages&gt;</code>。未覆盖的字段继续使用 <code>locale</code> 对应的默认文案，适合调整品牌用语。",
  "i18n.code.override": [
    "const captcha = createSliderCaptcha({",
    '  locale: "zh-CN",',
    "  messages: {",
    '    title: "请完成安全验证",',
    '    dragHint: "拖动拼图，让缺口完整显示",',
    "    successTimed: (ms) =>",
    "      `验证通过，用时 ${(ms / 1000).toFixed(1)} 秒`,",
    "  },",
    "});",
  ].join("\n"),
  "i18n.custom.tag": "自行提供语言",
  "i18n.custom.title": "新增内置以外的语言：提供完整的 <code>SliderCaptchaMessages</code>",
  "i18n.custom.text": "从使用的 SDK 包导入 <code>SliderCaptchaMessages</code> 类型，按完整结构准备一套文案，然后只传 <code>messages</code>，不设置未内置的 <code>locale</code>。需要覆盖弹层对话框名称、关闭按钮、组件标题与状态、成功耗时、错误与限流、有效期和拖动进度格式，以及图片替代文本和滑块无障碍文案。缺失字段会回落到 <code>zh-CN</code>。",
  "i18n.code.custom": [
    "import {",
    "  createSliderCaptcha,",
    "  type SliderCaptchaMessages,",
    '} from "@node-slider-captcha/web-sdk";',
    "",
    "const messages: SliderCaptchaMessages = {",
    '  widgetLabel: "Human verification",',
    '  dialogLabel: "Human verification dialog",',
    '  closeLabel: "Close verification",',
    '  title: "Complete the puzzle",',
    '  dragHint: "Drag the slider to the right",',
    "  successTimed: (ms) => `Verified in ${(ms / 1000).toFixed(1)}s`,",
    "  // …其余字段按 SliderCaptchaMessages 完整提供",
    "};",
    "",
    "const captcha = createSliderCaptcha({ messages });",
  ].join("\n"),
  "i18n.contract.label": "同一配置方式",
  "i18n.contract.note": "Web SDK · React · Vue · Angular · Svelte · Solid · Web Component 全部支持",
  "i18n.note": "React 等适配器使用相同的 <code>locale</code> 与 <code>messages</code> 配置；Web Component 通过 <code>locale</code> 属性或元素的 <code>messages</code> 属性设置。文案在创建时确定，当前不支持单次验证过程中热切换；切换语言时使用新配置重新创建实例。完整字段表与各框架示例见项目 <code>README.md</code> 的“国际化（i18n）”章节。",
  "flow.eyebrow": "使用流程",
  "flow.title": "验证归 SDK，业务归项目。",
  "flow.lead": "组件渲染时预加载；用户触发时显示；滑动成功后把票据交回业务代码。中间状态由 SDK 自动衔接。",
  "flow.1.title": "引入并配置",
  "flow.1.text": "<code>createSliderCaptcha(config)</code> 在模块或应用安装时配置一次，返回对应框架的接入函数。",
  "flow.2.title": "渲染即准备",
  "flow.2.text": "接入函数在组件挂载或运行时创建控制器，后台准备图形，状态从 <code>preparing</code> 进入 <code>ready</code>。",
  "flow.3.title": "触发并滑动",
  "flow.3.text": "业务按钮调用 <code>open()</code>，SDK 打开自己管理的弹层；成功后 Promise 返回票据。",
  "flow.4.title": "业务接口消费",
  "flow.4.text": "业务前端把票据放入自定义业务字段（示例名 <code>captchaToken</code>）；业务后端映射为固定字段 <code>ticket</code> 后消费。",
  "backend.eyebrow": "前后端协作",
  "backend.title": "业务后端如何消费票据",
  "backend.lead": "前端只负责把 <code>open()</code> 返回的票据交给自己的业务 API。业务接口的票据字段名由项目自行决定，下面示例命名为 <code>captchaToken</code>；真正消费票据时，图形服务的固定请求字段名是 <code>ticket</code>。<code>CAPTCHA_SERVICE_KEY</code> 永远不下发浏览器。",
  "backend.point1": "业务前端把票据放进自己的业务字段：字段名可任意命名，下面示例为 <code>captchaToken</code>。",
  "backend.point2": "业务后端取出该值后调用 <code>POST /api/captcha/tickets/consume</code>，请求体固定为 <code>{ ticket }</code>。",
  "backend.point3": "只有返回 <code>{ ok: true }</code> 才继续原业务；无效、过期、重放或密钥错误都不放行。",
  "backend.code": [
    "// 业务后端：向图形服务消费一次性票据",
    'app.post("/api/business-action", async (request, reply) => {',
    "  // 业务接口字段名可自定义，示例使用 captchaToken",
    "  const { captchaToken } = request.body;",
    "  const response = await fetch(",
    '    "http://127.0.0.1:3000/api/captcha/tickets/consume",',
    "    {",
    '      method: "POST",',
    "      headers: {",
    '        "Content-Type": "application/json",',
    '        "X-Captcha-Service-Key": process.env.CAPTCHA_SERVICE_KEY,',
    "      },",
    "      body: JSON.stringify({ ticket: captchaToken }), // 固定字段名是 ticket",
    "    },",
    "  );",
    "  const result = await response.json();",
    "  if (!result.ok) {",
    '    return reply.code(401).send({ code: "CAPTCHA_REQUIRED" });',
    "  }",
    "",
    "  // 票据有效且已消费；仅在这里继续执行业务动作",
    "  return { ok: true };",
    "});",
  ].join("\n"),
  "backend.pythonCode": [
    "# 业务接口参数字段名可自定义，示例为 captcha_token；图形服务固定字段是 ticket",
    "# 业务后端：向图形服务消费一次性票据，成功后才继续执行原业务",
    "import json",
    "import os",
    "import urllib.error",
    "import urllib.request",
    "",
    "CAPTCHA_SERVICE_URL = os.environ.get(",
    '    "CAPTCHA_SERVICE_URL", "http://127.0.0.1:3000"',
    ")",
    "",
    "def consume_ticket(ticket: str) -> bool:",
    "    request = urllib.request.Request(",
    '        CAPTCHA_SERVICE_URL + "/api/captcha/tickets/consume",',
    '        data=json.dumps({"ticket": ticket}).encode("utf-8"),  # 固定字段名是 ticket',
    '        method="POST",',
    "        headers={",
    '            "Content-Type": "application/json",',
    '            "X-Captcha-Service-Key": os.environ["CAPTCHA_SERVICE_KEY"],',
    "        },",
    "    )",
    "    try:",
    "        with urllib.request.urlopen(request, timeout=3) as response:",
    '            return json.load(response).get("ok") is True',
    "    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError):",
    "        return False",
    "",
    "def protected_action(resource_id, captcha_token):",
    "    if not resource_id:",
    '        return {"ok": False, "code": "INVALID_RESOURCE"}, 400',
    "    if not captcha_token or not consume_ticket(captcha_token):",
    '        return {"ok": False, "code": "CAPTCHA_REQUIRED"}, 401',
    '    return {"ok": True, "result": perform_protected_action(resource_id)}, 200',
  ].join("\n"),
  "deploy.eyebrow": "自部署",
  "deploy.title": "部署到你自己的服务器，<br /><em>不再依赖外部验证服务。</em>",
  "deploy.lead": "验证服务、题目、票据和私有图片都由自己控制。运行时不需要公共 npm、外部 CDN 或第三方验证域名；安装完成后，断外网也可继续验证。",
  "aria.deploySelector": "自部署方式配置",
  "deploy.selector.runtime": "运行方式",
  "deploy.selector.platform": "运行平台",
  "deploy.selector.storage": "存储模式",
  "deploy.selector.proxy": "反向代理",
  "aria.deployRuntime": "选择部署运行方式",
  "aria.deployPlatform": "选择部署平台",
  "aria.deployStorage": "选择存储模式",
  "aria.deployProxy": "选择反向代理方式",
  "deploy.guide": "查看完整自部署指南",
  "delivery.eyebrow": "多类型交付",
  "delivery.title": "同一个 SDK，<br />npm 包与 JS SDK 任选。",
  "delivery.lead": "同一个 SDK 支持多种获取与交付类型，当前提供 npm 包和 JS SDK，后续类型继续共用相同的 <code>createSliderCaptcha</code>、Hook 与类型契约。账号可用时通过 npm 管理版本；需要离线交付时直接从本页下载 JS SDK。",
  "delivery.npm.title": "npm 包",
  "delivery.npm.text": "适合 public npm、企业私有 registry，以及通过 package-lock.json 统一管理版本的多个项目。",
  "delivery.vendor.title": "JS SDK 直接下载",
  "delivery.vendor.text": "压缩包包含 ESM、source map、TypeScript 类型、版本清单和接入说明。解压到项目后直接相对导入，不依赖 npm 或公共 CDN。",
  "delivery.vendor.download": "下载 JS SDK",
  "cta.eyebrow": "开始接入",
  "cta.title": "选择熟悉的前端方式。",
  "cta.text": "回到在线示例选择熟悉的前端方式，查看完整接入代码并直接运行；所有框架共用同一验证服务、票据协议和交互体验。",
  "cta.back": "回到在线示例",
  "cta.download": "下载 JS SDK",
  "footer.left": "Node Slider Captcha · 自托管图形验证",
  "footer.right": "多框架 SDK · 本地单租户模式",
} as const;

type UiKey = keyof typeof ZH_UI;

const EN_UI: Record<UiKey, string> = {
  "meta.title": "Node Slider Captcha · Self-hosted slider verification",
  "meta.description": "Self-hosted slider captcha service with no AppID, supporting Vanilla JavaScript, React, Vue, Angular, Svelte, Solid and Web Components",
  "aria.home": "Node Slider Captcha home",
  "aria.nav": "Page section navigation",
  "aria.language": "Change page language",
  "nav.features": "Capabilities",
  "nav.frameworks": "Frameworks",
  "nav.examples": "Live demos",
  "nav.i18n": "i18n",
  "nav.flow": "Flow",
  "nav.deploy": "Self-hosting",
  "nav.delivery": "Downloads",
  "hero.badge": "Self-hosted · Multi-framework SDK",
  "hero.title": "Keep slider verification<br /><em>on your own<br />server.</em>",
  "hero.lead": "A slider verification service and multi-framework SDK for existing frontend projects. Deploy once, call <code>open()</code> from Vanilla JavaScript or your framework adapter, then hand the one-time ticket to your existing business API.",
  "hero.cta": "Run the multi-framework demos",
  "hero.proof.deps.value": "0",
  "hero.proof.deps.label": "External runtime dependencies",
  "hero.proof.appid.value": "None",
  "hero.proof.appid.label": "AppID / vendor account",
  "hero.proof.ticket.value": "1",
  "hero.proof.ticket.label": "Opaque one-time ticket",
  "aria.heroVisual": "React SDK usage example",
  "hero.code": [
    '<span class="c-muted">// Configure once; this English page sets locale: "en"</span>',
    '<span class="c-key">export const</span> useSliderCaptcha =',
    '  <span class="c-fn">createSliderCaptcha</span>({ locale: <span class="c-str">"en"</span> });',
    '',
    '<span class="c-muted">// Inside your component</span>',
    '<span class="c-key">const</span> { open, cancel, reset, state } = <span class="c-fn">useSliderCaptcha</span>();',
    '',
    '<span class="c-key">const</span> ticket = <span class="c-key">await</span> <span class="c-fn">open</span>();',
    '<span class="c-muted">// The business API ticket field name is project-defined; this example uses captchaToken</span>',
    '<span class="c-key">await</span> <span class="c-fn">submitBusinessAction</span>({ captchaToken: ticket });',
  ].join("\n"),
  "hero.status.preload": "SDK prepares a challenge in the background",
  "hero.status.modal": "The SDK manages the modal",
  "aria.features": "Product capabilities",
  "feature.1.title": "Self-hosted runtime",
  "feature.1.text": "Service, SDK, images and state stay on your own server. No waiting for a third-party domain or external link to recover.",
  "feature.2.title": "No local identifiers",
  "feature.2.text": "Single-tenant deployments need no AppID, SceneID or vendor credentials. Install once and connect multiple projects.",
  "feature.3.title": "Multi-framework SDK",
  "feature.3.text": "Vanilla JavaScript, React, Vue, Angular, Svelte, Solid and Web Components share one controller contract.",
  "feature.4.title": "One ticket handoff",
  "feature.4.text": "A successful slide returns a ticket. Once your business API consumes it, continue with the original protected business action.",
  "frameworks.eyebrow": "First-round framework support",
  "frameworks.title": "One verification core,<br />seven frontend integrations.",
  "frameworks.lead": "Frameworks only decide how reactive state is exposed. Image generation, the slider modal, retries, timed success feedback, the green check icon, one-time tickets and next-challenge prewarming all reuse the same core.",
  "framework.vanilla.badge": "Framework-agnostic",
  "framework.vanilla.title": "Vanilla JavaScript",
  "framework.vanilla.text": "<code>createSliderCaptcha(config)</code> returns a controller with <code>open()</code> and <code>subscribe()</code>.",
  "framework.react.badge": "Live example",
  "framework.react.title": "React",
  "framework.react.text": "The factory returns a Hook. Destructure <code>{ open, cancel, reset, state }</code>; no Provider required.",
  "framework.vue.badge": "Vue 3",
  "framework.vue.title": "Vue 3",
  "framework.vue.text": "Composition API composable. State is a readonly <code>Ref</code> and unwraps automatically in templates.",
  "framework.angular.badge": "17+",
  "framework.angular.title": "Angular",
  "framework.angular.text": "Use within an injection context. State is a readonly <code>Signal</code>, cleaned up automatically by <code>DestroyRef</code>.",
  "framework.svelte.badge": "Svelte 5",
  "framework.svelte.title": "Svelte 5",
  "framework.svelte.text": "Returns action functions and a standard <code>Readable</code> store. Subscribe with <code>$captchaState</code>.",
  "framework.solid.badge": "Signals",
  "framework.solid.title": "SolidJS",
  "framework.solid.text": "<code>state</code> is a Signal Accessor with fine-grained reactivity and SSR safety.",
  "framework.element.badge": "Web Component",
  "framework.element.title": "Web Components",
  "framework.element.text": "Import the module to register <code>&lt;slider-captcha&gt;</code>. Events and methods are available for Lit and other projects.",
  "frameworks.contract.label": "Shared business contract",
  "frameworks.contract.note": "One service · One ticket protocol · One interaction experience",
  "examples.eyebrow": "Runnable multi-framework live demos",
  "examples.title": "Read the complete code on the left,<br /><em>run it on the right.</em>",
  "examples.lead": "Pick a framework to see the complete source for that integration on the left while the real adapter package loads on the right. Clicking the button opens the same captcha modal and submits the one-time ticket to the business API.",
  "aria.examplesWorkbench": "Multi-framework code and live runtime demo",
  "aria.chooseFramework": "Choose a framework",
  "aria.codePane": "Complete code for the selected framework",
  "aria.runtimePane": "Live runtime result for the selected framework",
  "examples.live": "LIVE",
  "i18n.eyebrow": "Internationalization · i18n",
  "i18n.title": "Chinese and English built in,<br /><em>with copy you can override per project.</em>",
  "i18n.lead": "<code>locale</code> is optional and defaults to <code>zh-CN</code>; the built-in locales are <code>zh-CN</code> and <code>en</code>, so it works without configuration. Use the same <code>messages</code> option to override brand copy or add another language. Examples fill <code>locale</code> from the current page language: <code>zh-CN</code> on the Chinese page and <code>en</code> on this English page.",
  "i18n.builtin.tag": "Built-in locales",
  "i18n.builtin.title": "Chinese by default, or switch to English with one option",
  "i18n.builtin.text": "Every framework adapter shares the same message model. Titles, drag hints, verification states, timed success feedback, errors and rate limits, countdowns and accessible names all change with the locale.",
  "i18n.code.builtin": [
    "// This English page uses en",
    'const captcha = createSliderCaptcha({ locale: "en" });',
    "",
    "// Built-in Chinese is also available",
    'const chinese = createSliderCaptcha({ locale: "zh-CN" });',
  ].join("\n"),
  "i18n.override.tag": "Partial overrides",
  "i18n.override.title": "Keep a built-in locale and replace only the fields you need",
  "i18n.override.text": "<code>messages</code> accepts <code>Partial&lt;SliderCaptchaMessages&gt;</code>. Fields you leave out keep the defaults for <code>locale</code>, which is ideal for brand wording.",
  "i18n.code.override": [
    "const captcha = createSliderCaptcha({",
    '  locale: "en",',
    "  messages: {",
    '    title: "Confirm you are human",',
    '    dragHint: "Slide the piece into the gap",',
    "    successTimed: (ms) =>",
    "      `Verified in ${(ms / 1000).toFixed(1)}s`,",
    "  },",
    "});",
  ].join("\n"),
  "i18n.custom.tag": "Bring your own language",
  "i18n.custom.title": "Add a language beyond the built-ins with a complete <code>SliderCaptchaMessages</code> object",
  "i18n.custom.text": "Import the <code>SliderCaptchaMessages</code> type from the SDK package you use, prepare a complete message object, then pass only <code>messages</code> without setting an unsupported <code>locale</code>. Cover the modal dialog name and close button, widget title and states, timed success text, errors and rate limiting, expiry and drag progress formats, image alt text and slider accessibility copy. Missing fields fall back to <code>zh-CN</code>.",
  "i18n.code.custom": [
    "import {",
    "  createSliderCaptcha,",
    "  type SliderCaptchaMessages,",
    '} from "@node-slider-captcha/web-sdk";',
    "",
    "const messages: SliderCaptchaMessages = {",
    '  widgetLabel: "Human verification",',
    '  dialogLabel: "Human verification dialog",',
    '  closeLabel: "Close verification",',
    '  title: "Complete the puzzle",',
    '  dragHint: "Drag the slider to the right",',
    "  successTimed: (ms) => `Verified in ${(ms / 1000).toFixed(1)}s`,",
    "  // …provide every remaining SliderCaptchaMessages field",
    "};",
    "",
    "const captcha = createSliderCaptcha({ messages });",
  ].join("\n"),
  "i18n.contract.label": "One configuration model",
  "i18n.contract.note": "Supported by Web SDK · React · Vue · Angular · Svelte · Solid · Web Component",
  "i18n.note": "React and the other adapters use the same <code>locale</code> and <code>messages</code> options; the Web Component accepts a <code>locale</code> attribute or a <code>messages</code> property on the element. Copy is fixed when an instance is created and cannot be hot-switched during a single verification; create a new instance with the new configuration to change language. See the “Internationalization (i18n)” section in the project <code>README.md</code> for the full field table and framework examples.",
  "flow.eyebrow": "Integration flow",
  "flow.title": "Verification belongs to the SDK. Business logic stays in your app.",
  "flow.lead": "Prewarm on render; present when the user triggers it; hand the ticket back to business code after a successful slide. The SDK handles every intermediate state.",
  "flow.1.title": "Import and configure",
  "flow.1.text": "<code>createSliderCaptcha(config)</code> is configured once at module or app setup and returns the integration function for that framework.",
  "flow.2.title": "Render to prepare",
  "flow.2.text": "The integration function creates a controller when a component mounts or the runtime starts, then prepares an image in the background as state moves from <code>preparing</code> to <code>ready</code>.",
  "flow.3.title": "Trigger and slide",
  "flow.3.text": "Your business button calls <code>open()</code>. The SDK opens its own modal and returns a ticket from the Promise after success.",
  "flow.4.title": "Consume in your API",
  "flow.4.text": "The frontend puts the ticket in a project-defined business field (example: <code>captchaToken</code>); the backend maps it to the fixed <code>ticket</code> field before consumption.",
  "backend.eyebrow": "Frontend and backend",
  "backend.title": "How the business backend consumes a ticket",
  "backend.lead": "The frontend only hands the string returned by <code>open()</code> to its own business API. The business endpoint chooses its own field name; this example uses <code>captchaToken</code>. When consuming the ticket, the captcha service always requires the fixed field <code>ticket</code>. <code>CAPTCHA_SERVICE_KEY</code> never reaches the browser.",
  "backend.point1": "The business frontend puts the ticket in its own field: any name is valid; this example uses <code>captchaToken</code>.",
  "backend.point2": "The business backend maps that value to the fixed body <code>{ ticket }</code> and calls <code>POST /api/captcha/tickets/consume</code>.",
  "backend.point3": "Continue only when the response is <code>{ ok: true }</code>; invalid, expired, replayed or unauthorized tickets never pass.",
  "backend.code": [
    "// Business backend: consume the one-time ticket",
    'app.post("/api/business-action", async (request, reply) => {',
    "  // Business API field name is project-defined; this example uses captchaToken",
    "  const { captchaToken } = request.body;",
    "  const response = await fetch(",
    '    "http://127.0.0.1:3000/api/captcha/tickets/consume",',
    "    {",
    '      method: "POST",',
    "      headers: {",
    '        "Content-Type": "application/json",',
    '        "X-Captcha-Service-Key": process.env.CAPTCHA_SERVICE_KEY,',
    "      },",
    "      body: JSON.stringify({ ticket: captchaToken }), // fixed field name is ticket",
    "    },",
    "  );",
    "  const result = await response.json();",
    "  if (!result.ok) {",
    '    return reply.code(401).send({ code: "CAPTCHA_REQUIRED" });',
    "  }",
    "",
    "  // Ticket is valid and consumed; continue the protected action only here",
    "  return { ok: true };",
    "});",
  ].join("\n"),
  "backend.pythonCode": [
    "# Business API argument name is project-defined (captcha_token here); the captcha service field is fixed: ticket",
    "# Business backend: consume the one-time ticket before the protected action",
    "import json",
    "import os",
    "import urllib.error",
    "import urllib.request",
    "",
    "CAPTCHA_SERVICE_URL = os.environ.get(",
    '    "CAPTCHA_SERVICE_URL", "http://127.0.0.1:3000"',
    ")",
    "",
    "def consume_ticket(ticket: str) -> bool:",
    "    request = urllib.request.Request(",
    '        CAPTCHA_SERVICE_URL + "/api/captcha/tickets/consume",',
    '        data=json.dumps({"ticket": ticket}).encode("utf-8"),  # fixed field name is ticket',
    '        method="POST",',
    "        headers={",
    '            "Content-Type": "application/json",',
    '            "X-Captcha-Service-Key": os.environ["CAPTCHA_SERVICE_KEY"],',
    "        },",
    "    )",
    "    try:",
    "        with urllib.request.urlopen(request, timeout=3) as response:",
    '            return json.load(response).get("ok") is True',
    "    except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError):",
    "        return False",
    "",
    "def protected_action(resource_id, captcha_token):",
    "    if not resource_id:",
    '        return {"ok": False, "code": "INVALID_RESOURCE"}, 400',
    "    if not captcha_token or not consume_ticket(captcha_token):",
    '        return {"ok": False, "code": "CAPTCHA_REQUIRED"}, 401',
    '    return {"ok": True, "result": perform_protected_action(resource_id)}, 200',
  ].join("\n"),
  "deploy.eyebrow": "Self-hosting",
  "deploy.title": "Deploy on your own server,<br /><em>with no external captcha dependency.</em>",
  "deploy.lead": "You control the verification service, challenges, tickets and private image pool. The runtime needs no public npm, external CDN or third-party captcha domain; after installation it keeps verifying with the internet disconnected.",
  "aria.deploySelector": "Self-hosting options",
  "deploy.selector.runtime": "Runtime",
  "deploy.selector.platform": "Platform",
  "deploy.selector.storage": "Storage",
  "deploy.selector.proxy": "Reverse proxy",
  "aria.deployRuntime": "Choose deployment runtime",
  "aria.deployPlatform": "Choose deployment platform",
  "aria.deployStorage": "Choose storage mode",
  "aria.deployProxy": "Choose reverse proxy",
  "deploy.guide": "Read the full self-hosting guide",
  "delivery.eyebrow": "Multiple delivery types",
  "delivery.title": "One SDK,<br />available as an npm package or a direct JS SDK.",
  "delivery.lead": "One SDK supports multiple acquisition and delivery types. Today you can use the npm packages or download the JS SDK; future types will keep the same <code>createSliderCaptcha</code>, Hook and type contracts. Manage versions through npm when your account allows it, or download the bundled JS SDK directly from this page for offline delivery.",
  "delivery.npm.title": "npm package",
  "delivery.npm.text": "Ideal for public npm, a private enterprise registry, or multiple projects that manage versions together through package-lock.json.",
  "delivery.vendor.title": "Download the JS SDK directly",
  "delivery.vendor.text": "The archive contains ESM, source maps, TypeScript types, a version manifest and setup instructions. Extract it into your project and import it with a relative path, with no npm or public CDN required.",
  "delivery.vendor.download": "Download JS SDK",
  "cta.eyebrow": "Start integrating",
  "cta.title": "Choose the frontend workflow you know.",
  "cta.text": "Jump back to the live demos, choose your framework, inspect the complete integration code and run it immediately. Every framework shares the same verification service, ticket protocol and interaction model.",
  "cta.back": "Back to live demos",
  "cta.download": "Download JS SDK",
  "footer.left": "Node Slider Captcha · Self-hosted slider verification",
  "footer.right": "Multi-framework SDK · Local single-tenant mode",
};

const ARIA: Record<SiteLocale, Record<string, string>> = {
  "zh-CN": {
    home: "Node Slider Captcha 首页",
    nav: "页面章节导航",
    language: "切换页面语言",
    github: "GitHub 仓库",
    heroVisual: "React SDK 使用示例",
    features: "产品特点",
    examplesWorkbench: "多框架代码与实时运行示例",
    chooseFramework: "选择框架",
    codePane: "当前框架完整代码",
    runtimePane: "当前框架实时运行结果",
    deploySelector: "自部署方式配置",
    deployRuntime: "选择部署运行方式",
    deployPlatform: "选择部署平台",
    deployStorage: "选择存储模式",
    deployProxy: "选择反向代理方式",
    backendExample: "业务后端消费票据示例",
  },
  en: {
    home: "Node Slider Captcha home",
    nav: "Page section navigation",
    language: "Change page language",
    github: "GitHub repository",
    heroVisual: "React SDK usage example",
    features: "Product capabilities",
    examplesWorkbench: "Multi-framework code and live runtime demo",
    chooseFramework: "Choose a framework",
    codePane: "Complete code for the selected framework",
    runtimePane: "Live runtime result for the selected framework",
    deploySelector: "Self-hosting options",
    deployRuntime: "Choose deployment runtime",
    deployPlatform: "Choose deployment platform",
    deployStorage: "Choose storage mode",
    deployProxy: "Choose reverse proxy",
    backendExample: "Business backend ticket consumption example",
  },
};

const listeners = new Set<(locale: SiteLocale) => void>();
let currentLocale: SiteLocale = "zh-CN";
let initialized = false;

export function isChineseLanguage(language: string): boolean {
  return /^zh(?:[-_]|$)/i.test(language.trim());
}

/** Chinese browser languages use zh-CN. Every other language falls back to en. */
export function resolveSiteLocale(languages: readonly string[]): SiteLocale {
  const primary = languages.map((language) => language.trim()).find(Boolean);
  return primary && isChineseLanguage(primary) ? "zh-CN" : "en";
}

export function normalizeSiteLocale(value: string | null | undefined): SiteLocale | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "en" || normalized.startsWith("en-")) return "en";
  if (normalized === "zh" || normalized.startsWith("zh-") || normalized.startsWith("zh_")) return "zh-CN";
  return null;
}

function detectBrowserLocale(): SiteLocale {
  if (typeof window === "undefined") return "zh-CN";
  const queryLocale = normalizeSiteLocale(new URLSearchParams(window.location.search).get("lang"));
  if (queryLocale) return queryLocale;
  try {
    const stored = normalizeSiteLocale(window.localStorage.getItem(STORAGE_KEY));
    if (stored) return stored;
  } catch {
    // Storage can be unavailable in privacy modes; browser language still works.
  }
  const navigatorLanguages = typeof navigator !== "undefined"
    ? [...(navigator.languages ?? []), navigator.language]
    : [];
  let intlLocale = "";
  try {
    intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    // Ignore engines without Intl.
  }
  return resolveSiteLocale([...navigatorLanguages, intlLocale].filter((item): item is string => Boolean(item)));
}

function applyStaticTranslations(): void {
  if (typeof document === "undefined") return;
  const ui = currentLocale === "zh-CN" ? ZH_UI : EN_UI;
  document.documentElement.lang = currentLocale;
  document.title = ui["meta.title"];
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = ui["meta.description"];

  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((element) => {
    const value = ui[element.dataset.i18n as UiKey];
    if (value !== undefined) element.textContent = value;
  });
  document.querySelectorAll<HTMLElement>("[data-i18n-html]").forEach((element) => {
    const value = ui[element.dataset.i18nHtml as UiKey];
    if (value !== undefined) element.innerHTML = value;
  });
  document.querySelectorAll<HTMLElement>("[data-i18n-aria]").forEach((element) => {
    const value = ARIA[currentLocale][element.dataset.i18nAria ?? ""];
    if (value) element.setAttribute("aria-label", value);
  });
  document.querySelectorAll<HTMLButtonElement>("[data-locale]").forEach((button) => {
    const selected = button.dataset.locale === currentLocale;
    button.setAttribute("aria-pressed", String(selected));
  });
  const switcher = document.querySelector<HTMLElement>("[data-language-switch]");
  switcher?.setAttribute("aria-label", ARIA[currentLocale].language ?? "");
}

function notify(): void {
  for (const listener of [...listeners]) listener(currentLocale);
}

export function initSiteI18n(): SiteLocale {
  if (initialized) {
    applyStaticTranslations();
    return currentLocale;
  }
  initialized = true;
  currentLocale = detectBrowserLocale();
  applyStaticTranslations();
  document.querySelectorAll<HTMLButtonElement>("[data-locale]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = normalizeSiteLocale(button.dataset.locale);
      if (next) setSiteLocale(next);
    });
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    const next = normalizeSiteLocale(event.newValue);
    if (next && next !== currentLocale) {
      currentLocale = next;
      applyStaticTranslations();
      notify();
    }
  });
  return currentLocale;
}

export function getSiteLocale(): SiteLocale {
  return currentLocale;
}

export function setSiteLocale(locale: SiteLocale): void {
  const normalized = normalizeSiteLocale(locale) ?? "en";
  if (normalized === currentLocale && initialized) return;
  currentLocale = normalized;
  try {
    window.localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // The in-page switch still works when storage is unavailable.
  }
  applyStaticTranslations();
  notify();
}

export function onSiteLocaleChange(listener: (locale: SiteLocale) => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function text(zh: string, en: string): string {
  return currentLocale === "zh-CN" ? zh : en;
}
