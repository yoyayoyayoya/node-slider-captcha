# Node Slider Captcha 自部署指南

本文面向需要在自有服务器上运行图形验证服务的部署者。部署完成后，业务 React、Vue、Angular、Svelte、Solid、Web Components 或原生 JavaScript 项目通过 SDK 连接该服务。

## 1. 部署组成

```text
业务浏览器页面
  │ 加载业务项目自己的页面和 SDK
  │ POST /api/captcha/slider
  │ POST /api/captcha/slider/verify
  ▼
Node.js 图形验证服务
  ├─ 单机模式：进程内存
  └─ 生产模式：Redis 6.2+

业务后端
  │ 持有 CAPTCHA_SERVICE_KEY
  │ POST /api/captcha/tickets/consume
  ▼
Node.js 图形验证服务 → 返回票据是否有效
```

图形验证服务不依赖公共 npm、外部 CDN、第三方验证域名或云服务。运行时只需要部署它的服务器；安装依赖完成后，断外网仍可运行。

## 2. 选择部署方式

| 方式 | 适用场景 | 外部依赖 |
|---|---|---|
| 单机 Node.js | 单实例、内网、小流量 | 无 Redis |
| Node.js + Redis | 正式生产、多实例、滚动升级 | Redis 6.2+ |
| Docker 镜像 | 标准化部署、容器平台、离线交付 | 可选 Redis |
| Web 静态包 + API | 独立产品站点与验证服务分离 | 静态服务器、API 服务 |

当前有两个独立发行物，不要混淆：

- **Web 站点发行包**：静态长页面，不包含验证 API。
- **服务端部署包 / Docker 镜像**：只包含验证 API，默认 `SERVE_WEB=false`，不包含站点。

## 3. 准备环境变量

从模板创建配置：

```bash
cp .env.example .env
```

生产配置示例：

```dotenv
NODE_ENV=production
HOST=0.0.0.0
PORT=3000
LOG_LEVEL=info
SERVE_WEB=false

CAPTCHA_TTL_SECONDS=90
TICKET_TTL_SECONDS=60
CAPTCHA_TOLERANCE_PX=4
CAPTCHA_STORE=memory
REDIS_URL=redis://127.0.0.1:6379
CAPTCHA_ASSETS_DIR=assets/backgrounds

CAPTCHA_SERVICE_KEY=replace-with-a-long-random-installation-key
CAPTCHA_TICKET_SCOPE=demo:action
```

生成服务密钥示例：

```bash
openssl rand -hex 32
```

把输出填入 `CAPTCHA_SERVICE_KEY`。业务后端调用票据消费接口时需要使用同一个值，浏览器 SDK 不需要它。

## 4. 从源码部署

要求 Node.js 24+。

```bash
git clone https://github.com/yoyayoyayoya/node-slider-captcha.git
cd node-slider-captcha
npm ci
npm run build
cp .env.example .env
# 编辑 .env
npm start
```

`npm start` 会读取项目根目录 `.env` 并启动 `dist/index.js`。

验证：

```bash
curl http://127.0.0.1:3000/healthz
```

预期：

```json
{"status":"ok","store":"memory"}
```

如果设置 `SERVE_WEB=true`，源码部署会同时托管仓库中构建好的产品长页面。正式生产推荐使用静态服务器独立托管 Web 包，验证服务保持 `SERVE_WEB=false`。

## 5. 部署原生服务端发行包

### Linux

```bash
tar -xzf node-slider-captcha-server-1.2.0-linux-x64.tar.gz
cd node-slider-captcha-server-1.2.0-linux-x64
cp .env.example .env
# 编辑 .env
./deploy/start.sh
```

要求 Linux x64、Node.js 24+。Linux arm64 使用对应的 `linux-arm64` 发行包。

### Windows

解压 `node-slider-captcha-server-1.2.0-win32-x64.zip`，要求 Windows x64 与 Node.js 24+：

```bat
copy .env.example .env
deploy\start.cmd
```

PowerShell 健康检查：

```powershell
Invoke-RestMethod http://127.0.0.1:3000/healthz
```

需要常驻 Windows 服务时，可使用 NSSM、WinSW 或任务计划程序注册 `deploy\start.cmd`。原生包需要目标机器安装 Node.js 24 x64，并已包含 Windows 生产依赖和 `sharp-win32-x64` 原生模块，运行时不访问 npm。

Windows 没有合适的原生 Redis 时，可用 Docker Desktop 启动 Redis，并让 Windows Node.js 服务连接本机映射端口：

```powershell
docker run -d --name captcha-redis --restart unless-stopped -p 6379:6379 redis:7-alpine
```

```dotenv
CAPTCHA_STORE=redis
REDIS_URL=redis://127.0.0.1:6379
```

也可以连接独立的 Linux Redis 服务。

## 6. Docker 部署

### 从源码构建

```bash
docker build --platform linux/amd64 \
  -t node-slider-captcha-server:1.2.0-amd64 .

docker run -d --name node-slider-captcha \
  --restart unless-stopped \
  --env-file .env \
  -p 3000:3000 \
  node-slider-captcha-server:1.2.0-amd64
```

### 使用离线镜像包

```bash
docker load -i node-slider-captcha-server-docker-1.2.0-linux-amd64.tar.gz
docker run -d --name node-slider-captcha \
  --restart unless-stopped \
  --env-file .env \
  -p 3000:3000 \
  node-slider-captcha-server:1.2.0-amd64
```

Linux arm64 的镜像标签是 `node-slider-captcha-server:1.2.0-arm64`。

Docker 镜像只包含 API，默认 `SERVE_WEB=false`。Windows 宿主机可使用 Docker Desktop + WSL2 运行 Linux 镜像。

### Docker Compose

```bash
docker compose up -d --build
```

使用 Redis：

```bash
docker compose -f compose.yaml -f compose.redis.yaml up -d --build
```

`compose.yaml` 中 `CAPTCHA_SERVICE_KEY` 和 `CAPTCHA_TICKET_SCOPE` 从宿主机环境变量读取，也可写入未被 Git 跟踪的 compose override 文件。

## 7. 单机模式与 Redis 模式

### 单机内存模式

```dotenv
CAPTCHA_STORE=memory
```

- 不需要 Redis。
- 题目和票据只存在当前进程。
- 进程重启后，尚未完成的题目失效，重新加载即可；已消费票据不会恢复。
- 只能单实例运行，不能把多个副本放在负载均衡后面。

### Redis 模式

```dotenv
CAPTCHA_STORE=redis
REDIS_URL=redis://redis-host:6379
```

- 题目和票据可被多个验证服务实例共享。
- Redis 需 6.2+ 以支持 `GETDEL`。
- 多实例部署时所有实例必须使用同一个 Redis 数据库和键前缀。
- Redis 不可用时验证服务应视为不可用，不应绕过验证。

生产 Redis 应限制在内网、启用认证或 TLS，并设置合理的内存淘汰策略。题目和票据都有短 TTL。

## 8. 私有背景图片

把图片放到 `CAPTCHA_ASSETS_DIR` 指向的目录，默认：

```text
assets/backgrounds/
```

支持 `.jpg`、`.jpeg`、`.png`、`.webp`。启动时图片会统一裁切为 `320×200` 并缓存在内存。目录为空时使用 12 套内置程序化背景。

Docker 部署应把图片目录挂载到容器可读路径，并同步修改 `CAPTCHA_ASSETS_DIR`：

```bash
docker run -d --name node-slider-captcha \
  -p 3000:3000 \
  -v /srv/captcha/backgrounds:/app/assets/backgrounds:ro \
  --env-file .env \
  node-slider-captcha-server:1.2.0-amd64
```

## 9. Nginx 与 HTTPS

推荐把业务页面和验证 API 暴露在同一域名下，避免浏览器跨域：

```text
https://app.example.com
  /             → 业务 React/Vue 等项目
  /api/*        → 自托管验证服务 127.0.0.1:3000
```

Nginx 示例：

```nginx
server {
    listen 443 ssl http2;
    server_name app.example.com;

    # ssl_certificate / ssl_certificate_key 按实际证书配置

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /healthz {
        proxy_pass http://127.0.0.1:3000;
    }
}
```

如果网站由独立 Web 站点发行包提供，把静态文件放在 Nginx `root`，保留上面的 `/api/` 转发即可。仓库的 `deploy/web/nginx.conf.example` 提供了静态站点示例；原生服务端发行包附带 `deploy/nginx.conf.example`，适合嵌入业务 SPA 的同源代理，Docker 部署可从仓库 `deploy/server/nginx.conf.example` 获取。

### 跨域说明

当前验证服务没有内置 CORS 配置。推荐使用上面的同源 `/api` 反向代理，此时 SDK 可以省略 `baseUrl`。

如果验证 API 必须独立为 `https://captcha-api.example.com`，需要由 Nginx、API 网关或后续版本的服务端 CORS 配置允许业务页面来源。仅在前端填写 `baseUrl` 不足以通过浏览器跨域检查。

## 10. 接入前端 SDK

通过同域 `/api` 代理时，业务项目不需要配置服务地址：

```ts
import { createSliderCaptcha } from "@node-slider-captcha/web-sdk";

// locale 可选，默认 zh-CN；需要英文或自定义文案时再传 locale / messages
const captcha = createSliderCaptcha();
const ticket = await captcha.open();
```

如果业务前端确实与验证服务同源，但部署在子路径，或通过网关使用完整同源 URL，可按实际路径配置 `baseUrl`。

客户端界面默认简体中文，内置 `zh-CN` 与 `en`，也支持通过 `messages` 局部覆盖或提供新的语言。完整字段与示例见仓库根 `README.md` 的“国际化（i18n）”章节。

各框架的完整接入代码位于统一产品长页面的 `#examples` 章节左侧，或对应 `packages/<framework>/README.md`。

## 11. 业务后端消费票据

前端拿到票据后提交给业务 API。业务后端在执行业务动作前调用：

```http
POST http://127.0.0.1:3000/api/captcha/tickets/consume
Content-Type: application/json
X-Captcha-Service-Key: <与验证服务相同的 CAPTCHA_SERVICE_KEY>

{"ticket":"<前端提交的票据>"}
```

成功：

```json
{"ok":true}
```

无效、过期、已使用或作用域不符：

```json
{"ok":false,"code":"TICKET_REJECTED"}
```

密钥错误返回 HTTP 401 `UNAUTHORIZED`，且不会消费票据。业务后端应只在 `ok=true` 后继续执行原来的受保护业务操作。

业务后端完整示例（Node.js Fastify 与 Python）见 [BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md)，前端涉及的自动接口和数据结构见 [FRONTEND_INTEGRATION_API.md](FRONTEND_INTEGRATION_API.md)。

## 12. 部署验收

1. 健康检查成功：

   ```bash
   curl http://127.0.0.1:3000/healthz
   ```

2. 创建题目成功：

   ```bash
   curl -X POST http://127.0.0.1:3000/api/captcha/slider | head -c 120
   ```

   应返回 `challengeId`、背景图片和拼图块数据，不返回目标进度。

3. 纯 API 部署访问 `/` 应返回 404。
4. 浏览器打开业务页面，点击业务按钮能看到 SDK Shadow DOM 弹层。
5. 滑动成功后显示耗时和绿色 ✔，业务接口收到一次性票据。
6. 同一票据第二次消费返回拒绝。
7. 检查日志没有持续错误、401、429 或 5xx。

## 13. 升级与回滚

1. 升级前保留当前 `.env`、图片目录和容器镜像标签。
2. Redis 模式下可先启动新实例并检查 `/healthz`，再切换流量。
3. 内存模式升级会丢失未完成题目；滚动升级期间新请求会落到新实例。
4. 失败时把流量切回旧镜像或旧发行包目录，配置文件保持兼容。
5. 当前配置均为环境变量，无需数据库迁移。

## 14. 常见问题

- **端口已占用**：修改 `.env` 的 `PORT` 和 Nginx 转发端口。
- **容器启动了但浏览器无法访问**：检查 `HOST=0.0.0.0`、端口映射、防火墙与 HTTPS 代理。
- **页面跨域报错**：把验证接口放到同域 `/api` 反向代理；独立 API 域名需要配置 CORS。
- **业务后端返回 401**：检查 `CAPTCHA_SERVICE_KEY` 是否与验证服务一致。
- **票据总是被拒绝**：检查 TTL、`CAPTCHA_TICKET_SCOPE`、是否重复消费以及 Redis 是否共享。
- **多实例行为异常**：确认所有实例都设置 `CAPTCHA_STORE=redis` 并连接同一 Redis。
- **图片没有更新**：背景图片在进程启动时加载，替换图片后重启服务。
