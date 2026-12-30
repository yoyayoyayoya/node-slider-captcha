# Node Slider Captcha 服务端部署包

**简体中文** | [English](README.en.md)

这是纯 API 服务端发行包。它提供题目、滑动校验、票据签发、票据消费和健康检查接口，不随包交付 Web 站点。

## 运行要求与支持目标

- Node.js 24 或更新版本
- 可选 Redis 6.2+：单机模式无需 Redis
- 原生发行包目标：`linux-x64`、`linux-arm64`、`win32-x64`

生产依赖和对应目标的 `sharp` 原生包已经包含在发行包内，运行时不需要访问 npm。

## 启动

服务端同时提供原生 Node.js 发行包和 Docker 离线镜像包，任选一种部署。

### 原生 Node.js 发行包 · Linux

```bash
tar -xzf node-slider-captcha-server-1.2.0-linux-x64.tar.gz
cd node-slider-captcha-server-1.2.0-linux-x64

cp .env.example .env
# 按部署环境修改 HOST、PORT、存储方式与服务调用密钥

./deploy/start.sh
```

### 原生 Node.js 发行包 · Windows

解压 `node-slider-captcha-server-1.2.0-win32-x64.zip`，在解压目录执行：

```bat
copy .env.example .env
deploy\start.cmd
```

Windows 运行需要安装 Node.js 24 x64。`deploy\start.cmd` 会切换到发行包根目录并加载 `.env`。可使用 NSSM、WinSW 或任务计划程序把该命令注册为 Windows 服务。

### Docker 离线镜像包

```bash
docker load -i node-slider-captcha-server-docker-1.2.0-linux-amd64.tar.gz
docker run -d --name node-slider-captcha \
  --restart unless-stopped \
  --env-file .env \
  -p 3000:3000 \
  node-slider-captcha-server:1.2.0-amd64
```

Linux arm64 镜像名为 `node-slider-captcha-server:1.2.0-arm64`。Windows 宿主机可通过 Docker Desktop + WSL2 运行这些 Linux 容器；它们不是 Windows 原生容器镜像。

镜像内置 Node.js 24、生产依赖和图片处理库，不需要在宿主机安装 Node.js。镜像只包含 API 服务，默认 `SERVE_WEB=false`，不携带 Web 站点。

检查服务：

```bash
curl http://127.0.0.1:3000/healthz
```

成功响应示例：

```json
{"status":"ok","store":"memory"}
```

## 运行模式

### 单机模式

```dotenv
CAPTCHA_STORE=memory
SERVE_WEB=false
```

无需任何外部服务。重启进程会丢失尚未完成的题目，客户端重新获取题目即可。

### Redis 模式

```dotenv
CAPTCHA_STORE=redis
REDIS_URL=redis://redis:6379
```

适合多个服务端实例或滚动升级。所有实例需配置相同的 Redis。

## HTTP 接口

- `POST /api/captcha/slider`：创建滑块题目
- `POST /api/captcha/slider/verify`：提交滑动结果并取得一次性票据
- `POST /api/captcha/tickets/consume`：通用服务间票据消费接口
- `POST /api/captcha/...` 之外，`GET /healthz` 用于健康检查

票据消费请求：

```http
POST /api/captcha/tickets/consume
Content-Type: application/json
X-Captcha-Service-Key: <CAPTCHA_SERVICE_KEY>

{"ticket":"<captchaTicket>"}
```

成功返回 `{"ok":true}`；无效、过期、重放或作用域不符返回 `{"ok":false,"code":"TICKET_REJECTED"}`；密钥错误返回 HTTP 401 `UNAUTHORIZED`，且不会消费票据。

业务后端可使用任何 HTTP 客户端调用该接口，不要求特定语言或框架。

## 可选：Nginx 同源反向代理

需要把业务页面和验证 API 放在同一域名时再启用这一步。原生 Linux、Windows 发行包都包含 `deploy/nginx.conf.example`；Docker 部署可从仓库同一路径获取。

Linux：

```bash
sudo cp deploy/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
# 按实际修改 server_name、root 和 proxy_pass
sudo nginx -t && sudo nginx -s reload
curl http://app.example.com/healthz
```

Windows：

```powershell
Copy-Item .\deploy\nginx.conf.example C:\nginx\conf\conf.d\captcha-app.conf
notepad C:\nginx\conf\conf.d\captcha-app.conf
C:\nginx\nginx.exe -t -p C:\nginx
C:\nginx\nginx.exe -s reload -p C:\nginx
Invoke-RestMethod http://app.example.com/healthz
```

示例默认把同源 `/api/` 和 `/healthz` 转发到 `127.0.0.1:3000`。Nginx 也在 Docker 的 `captcha-net` 中时，把 `proxy_pass` 改为 `http://node-slider-captcha:3000`。

## systemd

把发行包目录放到 `/opt/node-slider-captcha-server`，按需修改 `deploy/node-slider-captcha.service` 中的用户和路径，然后：

```bash
sudo cp deploy/node-slider-captcha.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now node-slider-captcha
sudo systemctl status node-slider-captcha
```

## 图片目录

默认读取 `assets/backgrounds/` 下的 `.jpg`、`.jpeg`、`.png`、`.webp`。没有图片时使用内置程序化背景。

## 版本与校验

发行包根目录的 `VERSION` 记录版本、目标平台、Node 要求和构建时间；发布目录中的 `.sha256` 文件用于校验压缩包完整性。
