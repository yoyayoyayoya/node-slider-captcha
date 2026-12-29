# 产品打包与交付指南

本文面向需要从源码生成产品发行包的使用者。所有 `release:*` 命令都是独立入口，不需要先手工运行另一个 release 命令。

各交付物使用独立版本：SDK、服务端、Web 站点和 API 协议分别维护版本号。版本来源、升级规则、命名空间标签和兼容矩阵见 [VERSIONING.md](VERSIONING.md)。根 `package.json` 固定为 `0.0.0`，不参与发行产物命名。

## 1. 环境准备

- Node.js 24 或更新版本
- npm 11 或更新版本
- `zip` 与 `tar` 命令：生成 Web、SDK 和原生服务端压缩包
- Docker Engine：仅构建 Docker 发行包时需要

首次使用先安装依赖：

```bash
npm ci
```

以下命令均在项目根目录执行。

## 2. 产品与命令总览

| 产品 | npm 命令 | 必填参数 | 产物 |
|---|---|---|---|
| React vendor JS SDK | `release:sdk:vendor` | 无 | 可直接复制的 ESM 目录与 ZIP |
| Web 站点 | `release:web` | 无 | 纯静态站点 ZIP |
| 原生服务端 | `release:server:native` | `--target` | 对应平台的原生部署压缩包 |
| Docker 服务端 | `release:server:docker` | `--platform` | 可离线导入的 Docker 镜像 `.tar.gz` |

npm script 不预设架构或平台。平台由用户在 `--` 后显式提供；缺少必填参数或传入不支持的值时，脚本报错并列出支持值。

## 3. 打包 React vendor JS SDK

```bash
npm run release:sdk:vendor
```

脚本会构建 Web SDK 与 React SDK，再生成：

```text
release/vendor/slider-captcha/
  index.js
  index.js.map
  index.d.ts
  manifest.json
  README.md
release/node-slider-captcha-react-vendor-1.2.1.zip
public/downloads/node-slider-captcha-react-vendor-1.2.1.zip
```

解压后把 `slider-captcha/` 复制到 React 项目的 `src/vendor/slider-captcha/`，通过相对路径导入。vendor 运行时复用业务项目已有的 React 18+。

该命令也会刷新 Web 站点使用的下载副本，因此单独执行后可以直接从本地站点下载最新 SDK。

## 4. 打包 Web 站点

```bash
npm run release:web
```

该命令是自包含的，会自动完成：

1. 构建 Web SDK 与 React SDK；
2. 生成 vendor JS SDK 下载 ZIP 并同步到 `public/downloads/`；
3. 构建统一产品长页面到 `public/index.html` 与 `public/site-assets/`，其中包含七框架双栏示例工作台、中英文页面切换、浏览器语言识别以及随页面语言变化的代码和在线示例；
4. 打包静态站点并排除 source map。

产物：

```text
release/node-slider-captcha-web-1.3.0.zip
release/node-slider-captcha-web-1.3.0.zip.sha256
release/web-size.json
```

Web 包是纯静态站点，不包含服务端进程。它不连接 API 也能访问主页、查看完整源码和下载 JS SDK；只有需要实际运行交互示例时才连接服务端。可选部署方式是同域反向代理 `/api`，或分离部署并配置 API 地址。

## 5. 打包原生服务端

唯一命令：

```bash
npm run release:server:native -- --target <target>
```

`--target` 为必填参数，决定 npm 安装的生产依赖、`sharp` 原生包、包内启动脚本、输出文件名和 `VERSION` 内容。

| `--target` | 操作系统 | CPU | 压缩格式 | 原生依赖检查 | 启动方式 |
|---|---|---|---|---|---|
| `linux-x64` | Linux | x64 | `.tar.gz` | `sharp-linux-x64`、libvips | `deploy/start.sh` 或 systemd |
| `linux-arm64` | Linux | arm64 | `.tar.gz` | `sharp-linux-arm64`、libvips | `deploy/start.sh` 或 systemd |
| `win32-x64` | Windows | x64 | `.zip` | `sharp-win32-x64` | `deploy\start.cmd` |

示例：

```bash
# Linux x64
npm run release:server:native -- --target linux-x64

# Linux arm64
npm run release:server:native -- --target linux-arm64

# Windows x64
npm run release:server:native -- --target win32-x64
```

产物：

```text
release/node-slider-captcha-server-1.2.0-linux-x64.tar.gz
release/node-slider-captcha-server-1.2.0-linux-arm64.tar.gz
release/node-slider-captcha-server-1.2.0-win32-x64.zip
release/server-<target>-size.json
```

原生服务端包要求目标机器已安装 Node.js 24 或更新版本。包内包含编译后的 `dist/`、生产依赖、目标平台 `sharp` 原生模块、图片目录、环境变量样本、部署说明和对应平台启动脚本。

原生包默认 `SERVE_WEB=false`，只提供验证 API，不携带 Web 站点。

### 各平台启动

Linux：

```bash
tar -xzf node-slider-captcha-server-1.2.0-linux-x64.tar.gz
cd node-slider-captcha-server-1.2.0-linux-x64
cp .env.example .env
./deploy/start.sh
```

Windows：

```bat
copy .env.example .env
deploy\start.cmd
```

Windows 可以使用 NSSM、WinSW 或任务计划程序把 `deploy\start.cmd` 注册为服务。

## 6. 打包 Docker 服务端

只有一个命令：

```bash
npm run release:server:docker -- --platform <platform>
```

`--platform` 为必填参数，脚本把它传给 `docker build --platform`，并在构建后检查镜像元数据的操作系统和架构。

| `--platform` | 镜像文件 | 镜像标签（Tag） |
|---|---|---|
| `linux/amd64` | `node-slider-captcha-server-docker-1.2.0-linux-amd64.tar.gz` | `node-slider-captcha-server:1.2.0-amd64` |
| `linux/arm64` | `node-slider-captcha-server-docker-1.2.0-linux-arm64.tar.gz` | `node-slider-captcha-server:1.2.0-arm64` |

示例：

```bash
# Linux amd64
npm run release:server:docker -- --platform linux/amd64

# Linux arm64
npm run release:server:docker -- --platform linux/arm64
```

产物：

```text
release/node-slider-captcha-server-docker-1.2.0-<linux-amd64|linux-arm64>.tar.gz
release/node-slider-captcha-server-docker-1.2.0-<...>.tar.gz.sha256
release/docker-<amd64|arm64>-size.json
```

Docker 镜像是 Linux 容器镜像，包含 Node.js 24、生产依赖和 `sharp` 原生模块，只提供 API，默认 `SERVE_WEB=false`。

部署：

```bash
docker load -i node-slider-captcha-server-docker-1.2.0-linux-amd64.tar.gz
docker run -d --name node-slider-captcha \
  --restart unless-stopped \
  --env-file .env \
  -p 3000:3000 \
  node-slider-captcha-server:1.2.0-amd64
```

Windows 宿主机可通过 Docker Desktop + WSL2 运行 Linux amd64/arm64 容器。它不是 Windows 原生容器镜像。

### 平台注意事项

- 不传 `--platform` 或 `--target` 时脚本直接报错，不推断宿主机架构。
- Docker 平台由参数决定，Dockerfile 没有写死 CPU 架构。
- 在 arm64 机器上构建 `linux/amd64` 可能使用模拟执行，构建和验证会更慢。
- 原生服务端与 Docker 离线包均按架构独立交付，不是单个全平台通用文件。

## 7. 中文发行文档与校验

压缩包发布目录同时生成 `.sha256`；大小报告记录目标、压缩字节数、解压字节数或镜像大小。

校验示例：

```bash
# macOS
shasum -a 256 -c node-slider-captcha-web-1.3.0.zip.sha256

# Linux
sha256sum -c node-slider-captcha-server-1.2.0-linux-x64.tar.gz.sha256
```

查看内容：

```bash
unzip -l node-slider-captcha-web-1.3.0.zip
tar -tzf node-slider-captcha-server-1.2.0-linux-x64.tar.gz | head
unzip -l node-slider-captcha-server-1.2.0-win32-x64.zip | head
```

## 8. npm tarball（离线可选交付）

七个客户端包的官方 npm 当前版本为 `1.2.1`。六个适配包的旧 `1.2.0` 已删除；`web-sdk@1.2.0` 因 npm 对仍有依赖的包限制删除，已标记为弃用。离线交付仍可使用 vendor JS SDK；需要 npm `.tgz` 时，可执行以下操作生成 tarball，用于离线安装或上传企业私有 registry：

```bash
npm pack --workspace @node-slider-captcha/web-sdk --pack-destination release/npm
npm pack --workspace @node-slider-captcha/react --pack-destination release/npm
```

业务项目可本地安装收到的 `.tgz`，也可把同一 tarball 发布到公共或私有 registry。React 包依赖 Web SDK 包，因此两者需要一起交付。

## 8.1 维护者发布到官方 npm

发布脚本固定使用 `https://registry.npmjs.org/`，只处理七个公开包，按依赖顺序先发布 `web-sdk`，再发布框架适配器。脚本从 `versions.json` 的 `sdk` 读取版本，并校验七个包及内部依赖一致；还会检查 MIT 许可证、公共发布配置、官方 npm 登录、`@node-slider-captcha` 组织权限、构建产物和 Git 工作区。已经发布的版本会跳过，便于中断后继续。`1.2.0` 是首次发布版本，`1.2.1` 是当前 `latest`。

```bash
# 只打包并走 npm publish --dry-run，不实际发布
npm run publish_2_npm -- --dry-run

# 正式发布全部七个包
npm run publish_2_npm

# 只发布或续发指定适配器
npm run publish_2_npm -- --only=react,vue
```

账号启用 Security Key 2FA 时，每次发布按 npm 的浏览器提示完成安全密钥验证，不使用 TOTP OTP。脚本支持 `--skip-checks`、`--skip-git-check`、`--skip-scope-check` 用于排障，正常发布不应跳过检查。

## 9. 常见问题

- **为什么 Web 不需要 Node，而服务端需要？** Web 包只有静态文件；服务端包负责挑战、校验、票据和图片处理。
- **为什么 Docker 包约 100MB，而原生包约 12MB？** Docker 包含基础 Linux 用户空间、Node 运行时和镜像层；原生包假定目标机器已安装 Node.js 24。
- **为什么 Windows 原生包是 ZIP？** Windows 原生部署习惯解压 ZIP；Linux 使用保留可执行权限的 `.tar.gz`。
- **Windows 能否使用 Docker 包？** 可以，通过 Docker Desktop/WSL2 运行 Linux 容器；若需要 Windows 服务进程，使用 `win32-x64` 原生包。
- **可以同时生成多个平台吗？** 分别执行对应参数命令即可；每个命令只生成其参数指定的一种产品目标。
