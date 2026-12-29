# 第一版开发任务清单

依据：`docs/V1_SOLUTION.md`

状态：第一版任务已完成，类型检查、自动测试、构建及 Chromium 端到端验证通过。

## A. 后端恢复与本地单租户模型

- [x] 移除半成品 AppID、SceneID、应用注册表和按应用来源校验依赖
- [x] 本地模式挑战、校验、票据消费均不需要 AppID
- [x] 保持 `/api/captcha/slider`、`/api/captcha/slider/verify`、`/api/demo/action` 接口契约
- [x] 更新后端测试，覆盖一次性题目、票据、过期与重放

## B. 框架无关 Web SDK

- [x] 保留现有配置、请求、图片与滑块能力
- [x] 为实例增加 `cancel()`：未提交时撤销拖动并保留题目，校验中取消则换题
- [x] 保持 ESM、CommonJS、类型声明和版本化浏览器模块构建
- [x] 更新 SDK 协议测试与取消状态测试

## C. React SDK

- [x] 新建 `@node-slider-captcha/react` workspace 包
- [x] 实现 `createSliderCaptcha(config) → useSliderCaptcha`
- [x] Hook 返回具名对象 `{ open, cancel, reset, state }`，不返回 `ready`
- [x] 实现后台预热、延迟打开、取消、重置、成功自动预热下一题
- [x] 映射 `preparing / ready / opening / presenting / verifying / success / error`
- [x] 实现 SDK 自己的 Shadow DOM 弹层、关闭按钮、遮罩、Escape 与焦点恢复
- [x] 实现卸载清理，兼容 React StrictMode
- [x] 生成 ESM、CommonJS 和 TypeScript 类型声明

## D. React 示例与主页

- [x] 新建 `examples/react-demo` Vite React 工程
- [x] 在模块顶层调用 `createSliderCaptcha`，组件内解构 `{ open, cancel, reset, state }`
- [x] 实现业务按钮状态与 `open()` 调用
- [x] 票据随业务请求提交到 `/api/demo/action`，展示消费成功和失败
- [x] 构建 React 示例到 `public/react/`
- [x] 重做 `/` 主页，提供 React 示例入口与接入说明

## E. 验证与交付文档

- [x] 安装 React 与 Vite 示例依赖并更新锁文件
- [x] 根构建与检查脚本覆盖 Web SDK、React SDK、示例和后端
- [x] 运行类型检查、后端/Web SDK 测试和构建
- [x] 用真实 Chromium 验证主页入口、后台预热、弹层、取消、重置、成功、业务消费及二次使用失败
- [x] 更新根 README、Web SDK/React SDK 接入文档和本任务清单状态

## F. 第一版反馈迭代

- [x] React 示例已并入统一长页面，在 `#examples` 展示完整源码和实时运行结果
- [x] 滑动成功后保留约 1.2 秒成功缓冲
- [x] 成功状态显示本次拖动耗时
- [x] 滑块成功态显示为绿色背景与完成图标 ✔
- [x] 缓冲结束后关闭弹层、交付票据并自动预热下一题
- [x] 更新 Chromium 端到端断言，验证源码展示、耗时文案、绿色 ✔、缓冲时长和票据延后交付

## G. 多类型交付与 JS SDK 下载

- [x] 保留 npm 包 `@node-slider-captcha/web-sdk`、`@node-slider-captcha/react` 为正式交付方式
- [x] 保留直接复制的 vendor ESM JS SDK 模板与独立构建脚本，不写入根构建脚本
- [x] 生成自包含 `release/vendor/slider-captcha/`：运行时、source map、类型、manifest 与接入说明
- [x] 生成可直接下载的 ZIP，并静态托管在 `/downloads/`
- [x] 产品主页和 `/react/` 页面以“多类型交付”展示当前 npm 包与 JS SDK 的获取、安装和导入方式
- [x] React 示例继续通过 npm workspace 包运行，不同交付类型共用同一套业务代码
- [x] 验证下载链接返回有效 ZIP，包含完整 vendor 文件
- [x] 记录本地 npm tarball 为后续可选交付，当前发行物暂不生成 `.tgz`

## H. 服务端双部署制品

- [x] 原生部署包：`node-slider-captcha-server-1.2.0-linux-x64.tar.gz`
- [x] Docker 部署包：`node-slider-captcha-server-docker-1.2.0-linux-amd64.tar.gz`
- [x] Docker 镜像仅含 API 服务，默认 `SERVE_WEB=false`，不携带 Web 站点
- [x] 实际加载并启动 Docker 镜像，健康检查通过、题目图片生成成功、Web 根路径返回 404

## I. 参数化交付与 Windows 支持

- [x] npm 脚本只保留产品入口，不预设 `--target` 或 `--platform`
- [x] 原生服务端由 `--target` 支持 `linux-x64`、`linux-arm64`、`win32-x64`
- [x] 生成 Windows x64 ZIP，包含 `sharp-win32-x64` 原生模块与 `deploy/start.cmd`
- [x] Docker 只保留 `release:server:docker`，由 `--platform` 支持 `linux/amd64`、`linux/arm64`
- [x] 分别生成 amd64 与 arm64 Docker 离线包并按参数校验镜像元数据
- [x] `release:web` 自包含，无需预先手工运行 SDK vendor 命令
- [x] 新增 `docs/PRODUCT_DELIVERY.md`，记录命令、参数、支持平台、产物与校验方式

## J. 多框架可运行示例中心

- [x] 新增 `/examples/` 示例中心与 `examples/gallery` Vite 工程
- [x] 原生 JavaScript、React、Vue 3、Angular、Svelte 5、SolidJS、Web Components 均提供真实可运行示例
- [x] 主页顶部、Hero 与底部主入口均改为进入多框架示例中心
- [x] React 保留独立 `/react/` 完整示例页
- [x] Chromium 逐框架验证挂载、ready、open、滑动、票据消费与下一题预热
