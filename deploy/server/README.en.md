# Node Slider Captcha Server Distribution

[简体中文](README.md) | **English**

This is a pure API server distribution. It provides challenge creation, slider verification, ticket issuance, ticket consumption, and health-check endpoints. It does not include the Web site.

## Requirements and supported targets

- Node.js 24 or newer
- Optional Redis 6.2+: single-instance mode does not require Redis
- Native distribution targets: `linux-x64`, `linux-arm64`, `win32-x64`

Production dependencies and the matching native `sharp` package are already included in the distribution. Runtime access to npm is not required.

## Starting the service

The server is available as both a native Node.js distribution and an offline Docker image. Choose either deployment method.

### Native Node.js distribution · Linux

```bash
tar -xzf node-slider-captcha-server-1.2.0-linux-x64.tar.gz
cd node-slider-captcha-server-1.2.0-linux-x64

cp .env.example .env
# Set HOST, PORT, storage mode, and the service key for your environment

./deploy/start.sh
```

### Native Node.js distribution · Windows

Extract `node-slider-captcha-server-1.2.0-win32-x64.zip`, then run the following in the extracted directory:

```bat
copy .env.example .env
deploy\start.cmd
```

Windows requires Node.js 24 x64. `deploy\start.cmd` switches to the distribution root and loads `.env`. You can register the command as a Windows service with NSSM, WinSW, or Task Scheduler.

### Offline Docker image

```bash
docker load -i node-slider-captcha-server-docker-1.2.0-linux-amd64.tar.gz
docker run -d --name node-slider-captcha \
  --restart unless-stopped \
  --env-file .env \
  -p 3000:3000 \
  node-slider-captcha-server:1.2.0-amd64
```

The Linux arm64 image is `node-slider-captcha-server:1.2.0-arm64`. Windows hosts can run these Linux containers through Docker Desktop and WSL2; they are not native Windows container images.

The image contains Node.js 24, production dependencies, and image-processing libraries, so Node.js is not required on the host. The image contains only the API service. `SERVE_WEB=false` is the default, and the Web site is not included.

Check the service:

```bash
curl http://127.0.0.1:3000/healthz
```

Example successful response:

```json
{"status":"ok","store":"memory"}
```

## Operating modes

### Single-instance mode

```dotenv
CAPTCHA_STORE=memory
SERVE_WEB=false
```

No external service is required. Restarting the process loses incomplete challenges, and clients can simply request a new one.

### Redis mode

```dotenv
CAPTCHA_STORE=redis
REDIS_URL=redis://redis:6379
```

Suitable for multiple server instances or rolling upgrades. Every instance must use the same Redis.

## HTTP endpoints

- `POST /api/captcha/slider`: create a slider challenge
- `POST /api/captcha/slider/verify`: submit the slider result and receive a one-time ticket
- `POST /api/captcha/tickets/consume`: generic service-to-service ticket consumption endpoint
- In addition to `POST /api/captcha/...`, `GET /healthz` provides health checks

Ticket consumption request:

```http
POST /api/captcha/tickets/consume
Content-Type: application/json
X-Captcha-Service-Key: <CAPTCHA_SERVICE_KEY>

{"ticket":"<captchaTicket>"}
```

Success returns `{"ok":true}`. An invalid, expired, replayed, or out-of-scope ticket returns `{"ok":false,"code":"TICKET_REJECTED"}`. A bad key returns HTTP 401 `UNAUTHORIZED` without consuming the ticket.

Any business backend can call this endpoint with any HTTP client. No specific language or framework is required.

## Optional: same-origin Nginx reverse proxy

Enable this only when business pages and the CAPTCHA API must share one domain. Both native Linux and Windows distributions include `deploy/nginx.conf.example`. Docker deployments can obtain the same file at that repository path.

Linux:

```bash
sudo cp deploy/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
# Set server_name, root, and proxy_pass for your environment
sudo nginx -t && sudo nginx -s reload
curl http://app.example.com/healthz
```

Windows:

```powershell
Copy-Item .\deploy\nginx.conf.example C:\nginx\conf\conf.d\captcha-app.conf
notepad C:\nginx\conf\conf.d\captcha-app.conf
C:\nginx\nginx.exe -t -p C:\nginx
C:\nginx\nginx.exe -s reload -p C:\nginx
Invoke-RestMethod http://app.example.com/healthz
```

The example forwards same-origin `/api/` and `/healthz` to `127.0.0.1:3000` by default. If Nginx also runs on the Docker `captcha-net`, change `proxy_pass` to `http://node-slider-captcha:3000`.

## systemd

Place the distribution directory at `/opt/node-slider-captcha-server`, update the user and paths in `deploy/node-slider-captcha.service` as needed, then:

```bash
sudo cp deploy/node-slider-captcha.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now node-slider-captcha
sudo systemctl status node-slider-captcha
```

## Image directory

By default, the service reads `.jpg`, `.jpeg`, `.png`, and `.webp` files under `assets/backgrounds/`. If no images are present, a built-in procedural background is used.

## Version and checksums

`VERSION` in the distribution root records the version, target platform, Node.js requirement, and build time. The `.sha256` file in the release directory verifies archive integrity.
