# 版本管理与发布规则

Node Slider Captcha 不再使用“整个仓库一个发布版本”的模式。浏览器 SDK、服务端部署、Web 站点和 REST 协议分别维护版本，避免只修改一个区域时迫使其他交付物一起发版。

## 1. 当前版本

当前源码版本以根目录 [versions.json](../versions.json) 为总览：

| 组件 | 当前版本 | 覆盖范围 |
|---|---|---|
| API 协议 | `captcha-api-v1` | 出题、校验、票据消费接口和票据语义 |
| Web SDK | `1.2.1` | 七个 `@node-slider-captcha/*` 前端包与 React vendor JS SDK |
| Server | `1.2.0` | Node.js API、原生 Linux/Windows 包、Docker 镜像、服务端部署模板 |
| Web Site | `1.3.0` | 产品主页、双语文案、交互示例与静态 Web 发行包 |

`1.2.1` 是当前 npm `latest` 版本。六个适配包的旧 `1.2.0` 已删除；`web-sdk@1.2.0` 因 npm 限制仍有依赖的包不能删除，已标记为弃用。

## 2. 版本来源与校验

### 浏览器 SDK

七个前端包固定为同一 SDK 版本：

```text
packages/web-sdk/package.json
packages/react/package.json
packages/vue/package.json
packages/angular/package.json
packages/svelte/package.json
packages/solid/package.json
packages/element/package.json
```

规则：

- 七个 `version` 必须完全一致，并等于 `versions.json` 的 `sdk`。
- 框架适配包的 `@node-slider-captcha/web-sdk` 依赖版本必须等于同一 SDK 版本。
- `examples/site/package.json` 对七个 SDK 包的依赖也使用当前 SDK 版本。
- React vendor ZIP 的版本直接读取 `packages/react/package.json`，构建脚本还会校验它与 `versions.json.sdk` 一致。
- `scripts/publish-to-npm.mjs` 校验七个包、内部依赖、MIT License、registry 与构建产物。

### 服务端

`versions.json.server` 是服务端发布版本来源：

- `scripts/build-server-release.mjs` 生成的原生包目录、压缩包名和 `VERSION` 文件读取该版本。
- `scripts/build-docker-release.mjs` 生成的镜像标签、离线文件名和 OCI `org.opencontainers.image.version` 读取该版本。
- `deploy/server/README.md`、`docs/SELF_HOSTING.md` 中的服务端示例使用同一服务端版本。

### Web 站点

`versions.json.site` 与 `examples/site/package.json.version` 保持一致：

- `scripts/build-web-release.mjs` 使用站点版本生成 `node-slider-captcha-web-<site>`。
- 主页展示的下载 ZIP 属于 SDK 交付，使用 SDK 版本，不跟随站点版本。
- 主页 Hero 和 Footer 不再展示一个含义不明的全局产品版本号。

### 根 package.json

根 `package.json` 是私有 workspace 和工具脚本入口，版本固定为 `0.0.0`，不参与任何交付物命名或 npm 发布。

## 3. 各版本线何时升级

| 版本线 | Patch | Minor | Major |
|---|---|---|---|
| SDK | Bug、类型、文档或兼容修正 | 向后兼容的新能力、新配置、新语言文案字段 | 破坏公开 API、Hook 返回值、配置、包入口或浏览器兼容性 |
| Server | 修复、安全更新、兼容的构建修正 | 新接口、新环境变量、新存储能力、兼容的部署能力 | 破坏 REST 协议、配置语义、票据作用域或升级不兼容 |
| Site | 文案、样式和错误修正 | 新页面、新示例、新交互或信息架构调整 | 完全重做站点且旧地址/路由不再兼容 |
| API 协议 | 不单独使用 Patch/Minor；兼容扩展不改变 `v1` | 兼容新增字段或端点仍保持 `v1` | 删除/重命名字段、改变票据语义时升级 `captcha-api-v2` |

只修改根文档、部署脚本或内部测试时，不要求同时升级所有版本线。

## 4. 当前发布示例

本次版本调整对应：

```text
SDK     1.2.0 → 1.2.1  （修正 npm README、示例和字段说明）
Server  1.2.0 → 1.2.0  （服务端代码和部署行为没有变化，不重新发版）
Site    1.2.0 → 1.3.0  （新增前后端协作、Node.js/Python 示例与文档）
API     v1    → v1     （消费协议没有破坏性变化）
```

未来单独改服务端时只升级 Server；单独修 SDK 时只升级 SDK；只改主页时只升级 Site。

## 5. 发行命令与命名空间标签

新版本使用命名空间 Git 标签，不再使用裸 `vX.Y.Z`：

### SDK 发布

```text
tag: sdk-v1.2.1
```

```bash
npm run build
npm run check
npm run release:sdk:vendor
npm run publish_2_npm -- --dry-run
npm run publish_2_npm
```

产出：

- 七个 npm 包 `@node-slider-captcha/*@1.2.1`
- `node-slider-captcha-react-vendor-1.2.1.zip`

### 服务端发布

```text
tag: server-v1.2.0
```

```bash
npm run release:server:native -- --target linux-x64
npm run release:server:native -- --target linux-arm64
npm run release:server:native -- --target win32-x64
npm run release:server:docker -- --platform linux/amd64
npm run release:server:docker -- --platform linux/arm64
```

### Web 站点发布

```text
tag: site-v1.3.0
```

```bash
npm run release:web
```

产出 `node-slider-captcha-web-1.3.0.zip`。该静态包包含当前 SDK vendor 下载，但站点版本独立。

### API 协议

协议版本记录在 `versions.json.api` 和文档中，例如 `captcha-api-v1`。兼容 SDK 与服务端版本矩阵：

| SDK | Server | API |
|---|---|---|
| `1.2.x` | `1.2.x` | `captcha-api-v1` |

## 6. 发布前检查清单

1. 确认改动属于哪条版本线，只修改对应版本号。
2. 更新 `versions.json`、对应 package.json 以及文档中的版本示例。
3. SDK 发版时同步更新首页 vendor 下载文件名和站点依赖版本。
4. 服务端发版时同步确认部署文档中的原生包、Docker 标签。
5. 站点发版时运行 `npm run release:web`，不要把站点版本写入 npm 或服务端镜像。
6. 创建命名空间标签，分别推送相关标签与 `main`。
7. 不在同一个标签下混装 npm、Docker 和 Web 静态包。

## 7. 兼容性边界

- 浏览器 SDK 只依赖 `captcha-api-v1` 的创建题目和校验接口。
- 业务后端只依赖 `captcha-api-v1` 的票据消费接口。
- Node.js 和 Python 后端直接调用 REST 接口，不发布也不维护额外的后端 SDK。
- SDK 与 Server 可以在同一协议版本内独立升级；只有协议破坏性变化才要求双方同步大版本。
