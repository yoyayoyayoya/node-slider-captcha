# 前端框架适配第一轮

所有适配包复用 `@node-slider-captcha/web-sdk` 的原生控制器、Shadow DOM 弹层、状态机和验证服务协议。React 保持现有实现；本轮新增以下六种接入形态。

| 类型 | 包 | 状态暴露 |
|---|---|---|
| 原生 JS/TS | `@node-slider-captcha/web-sdk` | `controller.state` + `subscribe()` |
| Vue 3 | `@node-slider-captcha/vue` | `Readonly<Ref<State>>` |
| Angular 17+ | `@node-slider-captcha/angular` | `Signal<State>` |
| Svelte 5 | `@node-slider-captcha/svelte` | Svelte `Readable<State>` |
| SolidJS | `@node-slider-captcha/solid` | `Accessor<State>` |
| Web Components | `@node-slider-captcha/element` | `statechange` 事件、`state` 属性与 `subscribe()` |

## 统一契约

- `open(): Promise<string | null>`
- `cancel(): void`
- `reset(): void`
- `state`：`preparing / ready / opening / presenting / verifying / success / error`
- 本地部署无 AppID，所有适配器共用同一验证 API 与一次性票据
- 成功后约 1.2 秒成功反馈，显示拖动耗时与绿色 ✔，再交付票据并预热下一题
- 不使用 Provider、全局变量或 `<script>` 直链；SDK 通过 JavaScript 模块导入

## 构建与检查

```bash
npm run build:adapters
npm run typecheck:adapters
```

各包输出 ESM、CommonJS、source map 和 TypeScript 类型声明。统一长页面的 `#examples` 工作台左侧展示当前框架完整源码，右侧实时运行对应适配包，源码位于 `examples/site`；已用 Chromium 逐个验证原生 JavaScript、React、Vue 3、Angular、Svelte 5、SolidJS、Web Components 的组件挂载、后台预热、`open()`、弹层、滑动、票据消费与下一题预热。各框架独立 vendor 打包入口仍可在后续扩展。
