# Node Slider Captcha

[简体中文](README.md) | **English**

A self-hostable, multi-framework slider CAPTCHA service and SDK that runs without an AppID or external service dependency.

The product consists of three layers:

- **CAPTCHA service**: generates slider challenges, checks slider results, issues one-time tickets, and consumes tickets.
- **Native Web SDK**: a framework-agnostic browser controller that prewarms challenges, renders a Shadow DOM dialog, manages state, and exposes business operations.
- **Framework adapters**: map the same controller to a React Hook, Vue composable, Angular Signal, Svelte store, Solid Accessor, and Web Component.

Complete business flow:

```text
Configure the SDK in the frontend
→ The component mounts or the runtime prepares a challenge in the background
→ A business button calls open()
→ The user completes the slider challenge
→ open() returns a one-time ticket
→ The business frontend submits the ticket to its own API
→ The business backend consumes the ticket and continues the protected operation on success
```

## Quick start

Requires Node.js 24 or newer.

```bash
npm install
npm run dev
```

- Unified product page: <http://127.0.0.1:3000/>
- Live examples are sections on the same long page: `/#examples`
- Legacy `/examples/` and `/react/` URLs only redirect
- Deployment and integration instructions for LLMs and automation agents: [llms.txt](llms.txt)
- Independent versioning rules for the SDK, server, site, and protocol: [docs/VERSIONING.md](docs/VERSIONING.md)

The page has a fixed, floating header, and every navigation item is an anchor to a section on the same long page. The home page includes both Chinese and English interfaces, which can be switched from the right side of the header. On the first visit, the browser language is used: Chinese primary languages (`zh`, `zh-CN`, `zh-TW`, and so on) use Chinese; every other language falls back to English. A manual selection is remembered in the current browser.

Production build:

```bash
npm run build
npm start
```

Full checks:

```bash
npm run check
```

## Self-hosting on your own server

In production, only the CAPTCHA service needs to run. Business projects call it through the SDK. Runtime operation does not require public npm access, third-party CAPTCHA domains, or external cloud services.

The fastest API-only deployment:

```bash
npm ci
npm run build
cp .env.example .env
# Set HOST=0.0.0.0, SERVE_WEB=false, CAPTCHA_SERVICE_KEY, and other required values
npm start

curl http://127.0.0.1:3000/healthz
```

You can also use the included Dockerfile:

```bash
docker build --platform linux/amd64 -t node-slider-captcha-server:1.2.0-amd64 .

docker run -d --name node-slider-captcha \
  --restart unless-stopped \
  --env-file .env \
  -p 3000:3000 \
  node-slider-captcha-server:1.2.0-amd64
```

Deployment modes:

| Mode | Configuration | Use case |
|---|---|---|
| Single-instance memory | `CAPTCHA_STORE=memory` | Single instance, private network, no external dependencies |
| Standard production | `CAPTCHA_STORE=redis` | Multiple instances and rolling upgrades |
| Native Windows service | `win32-x64` distribution + `deploy\start.cmd` | Windows x64 with Node.js 24, or registered through NSSM/WinSW |
| Standalone Docker API | Image defaults to `SERVE_WEB=false` | Standardized, API-only deployment |
| Static Web package + API | Static site through Nginx, `/api` forwarded to the API | Separate product site and CAPTCHA service |

Serving the CAPTCHA API through a same-origin reverse proxy is recommended:

```text
https://app.example.com/api/*  →  http://127.0.0.1:3000
```

When using Nginx on the same origin, you do not need to write the complete configuration manually. The native server distribution includes `deploy/nginx.conf.example`. Edit it for your environment, validate it, and reload Nginx.

Linux:

```bash
sudo cp deploy/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
# Update server_name, root (the business static directory), and proxy_pass
sudo nginx -t && sudo nginx -s reload
```

Windows:

```powershell
Copy-Item .\deploy\nginx.conf.example C:\nginx\conf\conf.d\captcha-app.conf
notepad C:\nginx\conf\conf.d\captcha-app.conf
C:\nginx\nginx.exe -t -p C:\nginx
C:\nginx\nginx.exe -s reload -p C:\nginx
```

The Docker deployment can use the same example from `deploy/server/nginx.conf.example`. When Nginx is also on the `captcha-net` Docker network, change `proxy_pass` to `http://node-slider-captcha:3000`. The self-hosting selector on the home page adds the copy, edit, and reload steps only after Nginx is selected under “Reverse proxy”.

The SDK uses the default same-origin address, so `baseUrl` is unnecessary. The current service does not include built-in CORS support. A separate API domain must be configured through Nginx or a gateway to allow the required origins.

See [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md) for the complete configuration reference, Redis, Nginx, private images, ticket consumption, upgrades and rollback, and troubleshooting.

## Deploying the Web site

The product home page is a purely static Web package and does not include a Node.js process. It can be hosted in two ways:

1. Integrated hosting: set `SERVE_WEB=true` in the CAPTCHA service, and the Node.js process on port 3000 serves both the home page and the API. This is suitable for local use, private networks, and quick acceptance tests.
2. Separate hosting: deploy the Web distribution with Nginx or another static site server, and deploy the CAPTCHA API separately. This is suitable for production.

### Building the Web distribution

```bash
npm run release:web
```

Output:

- `release/node-slider-captcha-web-1.3.0.zip`
- `release/node-slider-captcha-web-1.3.0.zip.sha256`

The archive contains the static home page, seven-framework examples, browser SDK, vendor SDK download files, and an editable `nginx.conf.example`. It does not contain `.map` files.

### Linux + Nginx deployment

```bash
unzip node-slider-captcha-web-1.3.0.zip
sudo mkdir -p /var/www/node-slider-captcha-web
sudo cp -R node-slider-captcha-web-1.3.0/. /var/www/node-slider-captcha-web/
sudo cp node-slider-captcha-web-1.3.0/nginx.conf.example /etc/nginx/conf.d/captcha-web.conf
```

Edit `/etc/nginx/conf.d/captcha-web.conf`: set `server_name` to the actual domain. The default static directory is `/var/www/node-slider-captcha-web`. Configure production HTTPS certificates by following the comments in the example. The example already forwards same-origin `/api/` and `/healthz` to `127.0.0.1:3000`; that address must point to a running CAPTCHA service.

```bash
sudo nginx -t && sudo nginx -s reload
curl -I http://captcha.example.com/
curl http://captcha.example.com/healthz
```

### Windows + Nginx deployment

```powershell
Expand-Archive .\node-slider-captcha-web-1.3.0.zip -DestinationPath C:\apps
Copy-Item C:\apps\node-slider-captcha-web-1.3.0\nginx.conf.example C:\nginx\conf\conf.d\captcha-web.conf
notepad C:\nginx\conf\conf.d\captcha-web.conf
C:\nginx\nginx.exe -t -p C:\nginx
C:\nginx\nginx.exe -s reload -p C:\nginx
Invoke-RestMethod http://captcha.example.com/healthz
```

In the Windows configuration, use forward slashes for `root`, for example `C:/apps/node-slider-captcha-web-1.3.0`, and update `server_name` as needed.

If the business project already has its own React/Vue static site, keep the business project directory as Nginx `root` and merge only `location /api/` and `location = /healthz` from the example. The browser can then call the CAPTCHA service through same-origin `/api`, allowing the SDK to omit `baseUrl`. If Nginx and the API container run on the same Docker network, change `proxy_pass` to `http://node-slider-captcha:3000`.

During acceptance, home page assets and download links should return 200, and `/healthz` should return `{"status":"ok",...}`. If only the static package is deployed without a working API proxy, the page and code remain browsable, but the live CAPTCHA examples on the right cannot run. See [deploy/server/README.md](deploy/server/README.md) for native Windows API deployment and [deploy/web/README.md](deploy/web/README.md) for detailed Web package instructions.

## Supported frameworks

Every adapter reuses the native `@node-slider-captcha/web-sdk` controller and keeps the same business contract:

| Framework/runtime | Package | State exposure | Operation entry point |
|---|---|---|---|
| Native JavaScript/TypeScript | `@node-slider-captcha/web-sdk` | `controller.state` + `subscribe()` | `createSliderCaptcha(config)` |
| React 18+ | `@node-slider-captcha/react` | Reactive `state` returned by the Hook | `createSliderCaptcha(config)` returns a Hook |
| Vue 3 | `@node-slider-captcha/vue` | Readonly `Ref<SliderCaptchaState>` | Composition API composable |
| Angular 17+ | `@node-slider-captcha/angular` | Readonly `Signal<SliderCaptchaState>` | Used within an `inject()` context |
| Svelte 5 | `@node-slider-captcha/svelte` | Svelte `Readable` store | `subscribe()` and automatic template subscriptions |
| SolidJS | `@node-slider-captcha/solid` | `Accessor<SliderCaptchaState>` | Signal Accessor |
| Web Components / Lit projects | `@node-slider-captcha/element` | `state`, `statechange`, `subscribe()` | Custom element `<slider-captcha>` |

Detailed instructions for each framework are in the corresponding `packages/<name>/README.md`.

## Unified SDK contract

Native JavaScript/TypeScript is the shared foundation for every adapter. The complete controller interface is:

```ts
import { createSliderCaptcha } from "@node-slider-captcha/web-sdk";

// Simplified Chinese by default. No baseUrl is needed with a same-origin /api reverse proxy; pass locale or messages when required.
const captcha = createSliderCaptcha();

const unsubscribe = captcha.subscribe((state) => {
  button.disabled = state !== "ready";
  button.textContent = state === "preparing" ? "Preparing component" : "Continue";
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

// When leaving the page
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

| Member | Description |
|---|---|
| `open()` | Opens the SDK dialog. On success, shows feedback for about 1.2 seconds and returns the ticket string. Returns `null` after cancellation or reset. |
| `cancel()` | Closes the UI. An unsubmitted challenge remains available for the next open. |
| `reset()` | Discards the current challenge and prepares a new one in the background. |
| `state` | `preparing / ready / opening / presenting / verifying / success / error` |
| `subscribe()` | Immediately receives the current state and then every change; returns an unsubscribe function. |
| `destroy()` | Removes the dialog, event listeners, timers, and background instance. |

After successful verification, the SDK displays the drag duration and a green completion icon ✔. When the feedback delay ends, it closes the dialog, returns the ticket, and automatically prewarms the next challenge.

Every SDK uses its own Shadow DOM dialog. The business application does not render another CAPTCHA component, does not need an AppID, and does not use globals or a direct `<script>` include.

### State differences between frameworks

The adapter layer only changes how state is exposed to components:

```text
React       state is the reactive value returned by the Hook
Vue         state is a readonly Ref
Angular     state is a readonly Signal
Svelte      state is a Readable store
Solid       state is a Signal Accessor, read by calling state()
Web Element state is available through a property, an event, and subscribe()
```

`open / cancel / reset` keep the same semantics across every adapter.

## Internationalization (i18n)

The client SDK includes `zh-CN` and `en` and defaults to Simplified Chinese. `locale` is optional, and every framework adapter uses the same message model. `messages` can override some built-in copy or supply a completely new language.

```ts
const captcha = createSliderCaptcha();                    // Defaults to zh-CN
const english = createSliderCaptcha({ locale: "en" });   // Built-in English
```

### Translatable fields

`SliderCaptchaMessages` defines all interface copy. With `messages`, override only the fields you need and keep the defaults for the selected `locale` everywhere else:

| Field | Purpose |
|---|---|
| `widgetLabel` | Component region and accessible name |
| `dialogLabel` | Accessible name of the dialog |
| `closeLabel` | Accessible label and tooltip for the close button |
| `title` | Card title, such as “Drag the slider to complete the puzzle” |
| `refreshLabel` | Accessible label and title for the refresh button |
| `loading` | Generating or loading a challenge in the background |
| `dragHint` | Initial drag instruction |
| `dragging` | Instruction while dragging |
| `verifying` | Message while the server verifies the result |
| `success` | Generic success message |
| `successTimed(durationMs)` | Success message with drag duration; the argument is elapsed milliseconds |
| `rejected` | Message when the slider is not aligned |
| `retrying` | Message shown while replacing a challenge after a failed alignment |
| `expired` | Message when a challenge expires |
| `loadError` | Message when loading a challenge fails |
| `verifyError` | Message when the verification service fails |
| `rateLimited` | Message when requests are rate-limited |
| `ticketExpired` | Message when a successful ticket expires |
| `backgroundAlt` | Alternative text for the background image |
| `pieceAlt` | Alternative text for the puzzle piece |
| `sliderLabel` | Accessible label for the slider |
| `expiresIn(seconds)` | Countdown format; the argument is remaining seconds |
| `dragValue(percent)` | Accessible text for slider progress |

### Partial overrides or branded copy

Override a few strings while keeping an existing language:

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

React and the other framework adapters use the same `locale` and `messages` options:

```ts
const useSliderCaptcha = createSliderCaptcha({
  locale: "zh-CN",
  messages: {
    title: "请完成安全验证",
    dragHint: "拖动拼图，让缺口完整显示",
  },
});
```

### Adding another language

The only built-in `locale` values are `zh-CN` and `en`. To provide another language, import the `SliderCaptchaMessages` type and supply the complete object without setting an unsupported built-in `locale`:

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

Framework adapter packages also export the `SliderCaptchaMessages` type:

```ts
import type { SliderCaptchaMessages } from "@node-slider-captcha/react";
// It can also be imported from vue, angular, svelte, solid, and element
```

If a custom language supplies only some fields, missing fields fall back to the default `zh-CN` copy. A complete new language should therefore provide every field. `locale` is fixed when the instance is created; runtime hot-switching is not currently supported. To change languages, destroy the old instance and create another with the new configuration.

Advanced integrations can import `resolveMessages(locale?, overrides?)` from `@node-slider-captcha/web-sdk` to obtain the merged copy object. A Web Component selects a built-in language through its `locale` attribute, or receives partial overrides and a custom language through its `messages` property, for example `element.messages = customMessages`.

## Client SDK delivery types

The client SDK is delivered both as npm packages and as browser-ready JavaScript SDK files.

### npm packages

The current official npm version of all seven packages is `1.2.1`. The old `1.2.0` versions of the six adapters have been removed. `web-sdk@1.2.0` is deprecated because of npm dependency policy; use `1.2.1`:

```text
@node-slider-captcha/web-sdk    Native JavaScript/TypeScript core
@node-slider-captcha/react      React Hook and dialog
@node-slider-captcha/vue        Vue 3 composable
@node-slider-captcha/angular    Angular Signal service
@node-slider-captcha/svelte     Svelte 5 store adapter
@node-slider-captcha/solid      SolidJS Signal adapter
@node-slider-captcha/element    Web Components
```

Install the core package and the adapter you need, for example:

```bash
npm install @node-slider-captcha/web-sdk @node-slider-captcha/react
```

For another framework, replace the second package with `@node-slider-captcha/vue`, `@node-slider-captcha/angular`, and so on.

Use `npm pack` to create tarballs for every package if you need offline `.tgz` files or want to upload them to a private enterprise registry.

After signing in to official npm, maintainers can publish later versions through the repository scripts:

```bash
npm run publish_2_npm -- --dry-run
npm run publish_2_npm
```

The script publishes in dependency order, skips versions that are already published, and lets npm open the browser for Security Key verification.

### Direct JS SDK download

The current site provides `node-slider-captcha-react-vendor-1.2.1.zip`, a directly copyable React adapter build, at:

```text
/downloads/node-slider-captcha-react-vendor-1.2.1.zip
release/vendor/slider-captcha/
```

It contains ESM, source maps, self-contained TypeScript types, a manifest, and integration instructions. Extract the directory into a React project to use it without an npm account or public CDN.

Other framework adapters are currently delivered through workspace packages and their `dist/` build outputs. Independent ZIP files can later be added in the same vendor format.

Regenerate the current JS SDK download:

```bash
npm run release:sdk:vendor
```

## Live examples

The product home page at `/` is the single unified long page. Every fixed-header navigation item is an anchor on that page: capabilities, supported frameworks, live examples, internationalization, integration flow, self-hosting, and delivery downloads.

`#examples` is a two-column workbench with complete source code on the left and a live instance on the right:

- Select native JavaScript, React, Vue 3, Angular, Svelte 5, SolidJS, or Web Components at the top.
- The left column shows the complete business source for the selected framework, including file name and package name.
- The right column loads the real adapter package. You can open the dialog, drag the slider, receive a ticket, and submit it to `/api/demo/action`.
- Only the selected framework instance is mounted. Switching frameworks destroys the previous instance.
- Larger dependencies such as Angular are loaded on demand.
- The home page can switch between Chinese and English, including headings, explanations, deployment steps, code comments, the live panel, and CAPTCHA dialog copy. Chinese browsers use Chinese on first visit; every other language falls back to English.
- The Chinese live examples use the SDK's default `zh-CN` without an extra `locale`. English source examples and live instances explicitly use `locale: "en"`. Switching the page language updates both the code panel and the running instance.
- The built-in language and partial-override examples in `#i18n` also follow the selected page language: the Chinese page uses `locale: "zh-CN"` with Chinese overrides, and the English page uses `locale: "en"` with English overrides.

Language detection belongs only to the product home page and does not change the SDK contract: when `locale` is omitted, the SDK still defaults to `zh-CN`. Business projects that need English should explicitly pass `locale: "en"`.

The live example source is in `examples/site`. To run only the site during development:

```bash
npm run dev:site
```

This starts Vite on port 5175 and proxies `/api` to the CAPTCHA service on port 3000.

## Server API

### `POST /api/captcha/slider`

Creates a challenge with an empty request body. It returns a background with a gap, a transparent puzzle piece, canvas and piece dimensions, and the validity period. It does not return the target progress.

### `POST /api/captcha/slider/verify`

Submits `challengeId`, `progressBps`, and an optional trajectory. On success, it returns a one-time `ticket` and its validity period.

### `POST /api/captcha/tickets/consume`

A service-to-service ticket consumption endpoint. Send `X-Captcha-Service-Key` in the request header and `{ "ticket": "..." }` in the body. On success it returns `{"ok":true}`. An invalid, expired, replayed, or out-of-scope ticket returns `{"ok":false,"code":"TICKET_REJECTED"}`.

### `POST /api/demo/action`

A generic business endpoint used by the live examples. The first consumption succeeds; reusing the same ticket returns 401. A real business backend consumes the ticket first and then performs the originally protected operation.

## Business backend integration

The business frontend submits the ticket returned by `open()` to its own API. The backend must consume the ticket on the server before deciding whether to perform the protected action:

> Note: `captchaTicket` is only an example field name in the business API and can be renamed freely. The CAPTCHA service's own consumption body always uses `ticket`.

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

  // Perform the original operation only after the ticket is consumed successfully.
  return { ok: true, result: await performProtectedAction(resourceId) };
});
```

A Python backend can call the same REST endpoint with the standard library; no additional SDK is required:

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

See [docs/BACKEND_INTEGRATION.md](docs/BACKEND_INTEGRATION.md) for complete data structures, error handling, and Node.js/Python examples. See [docs/FRONTEND_INTEGRATION_API.md](docs/FRONTEND_INTEGRATION_API.md) for automatic frontend endpoints, business requests, and ticket response structures.

## Storage and deployment

`CAPTCHA_STORE=memory` is the default and requires no Redis, database, or external network. A process restart loses incomplete challenges, so this mode suits a single production instance, private networks, and local use. For multiple instances, use `CAPTCHA_STORE=redis`.

Configuration reference from `.env.example`:

| Variable | Default | Description |
|---|---:|---|
| `HOST` | `127.0.0.1` | Listen address; containers use `0.0.0.0` |
| `PORT` | `3000` | HTTP port |
| `SERVE_WEB` | `true` | Whether this process also serves the static Web site; use `false` for API-only deployment |
| `CAPTCHA_TTL_SECONDS` | `90` | Challenge lifetime |
| `TICKET_TTL_SECONDS` | `60` | Ticket lifetime |
| `CAPTCHA_TOLERANCE_PX` | `4` | Tolerance in source-image coordinates |
| `CAPTCHA_STORE` | `memory` | `memory` or `redis` |
| `REDIS_URL` | `redis://127.0.0.1:6379` | Redis connection URL |
| `CAPTCHA_ASSETS_DIR` | `assets/backgrounds` | Private background image directory |
| `CAPTCHA_SERVICE_KEY` | Local-development default | Installation key used for service-to-service ticket consumption |
| `CAPTCHA_TICKET_SCOPE` | `demo:action` | Business scope for ticket issuance and consumption |

## Project structure

```text
src/                          Node.js CAPTCHA service, challenges, tickets, and Redis adapter
packages/web-sdk/             Framework-agnostic native Web SDK and dialog controller
packages/react/               React Hook adapter
packages/vue/                 Vue 3 adapter
packages/angular/             Angular adapter
packages/svelte/              Svelte 5 adapter
packages/solid/               SolidJS adapter
packages/element/             Web Components adapter
examples/site/                Unified long page and seven-framework live example source
public/index.html             Built output of the single long product page
public/site-assets/           Long-page scripts, styles, and on-demand framework examples
public/sdk/                   Browser build of the native Web SDK
public/downloads/             Current SDK downloads and verification files
public/examples/, public/react/  Legacy redirects only
deploy/                       Web, native, and Docker server deployment templates
scripts/                      Parameterized build and release scripts
docs/FRONTEND_INTEGRATION_API.md  Frontend endpoints and data structures
docs/BACKEND_INTEGRATION.md       Business backend ticket consumption guide
docs/VERSIONING.md                Independent versioning for SDK, server, site, and protocol
llms.txt                      Product instructions for LLMs and automation agents
test/                         Server image, state machine, and HTTP tests
docs/                         Product, delivery, deployment, and framework documentation
```

## Build and checks

```bash
npm run build:sdks       # Web SDK + React SDK
npm run build:adapters   # Vue, Angular, Svelte, Solid, Web Components
npm run build:site       # Unified long page → public/index.html + public/site-assets
npm run build            # Build everything
npm run check            # All type checks and automated tests
```

## Product distribution packages

Package each product independently and let arguments determine the target:

```bash
npm run release:sdk:vendor
npm run release:web
npm run release:server:native -- --target linux-x64
npm run release:server:native -- --target linux-arm64
npm run release:server:native -- --target win32-x64
npm run release:server:docker -- --platform linux/amd64
npm run release:server:docker -- --platform linux/arm64
```

Independent scripts generate Web, native server, and offline Docker packages under the local `release/` directory. That directory is not committed to Git. See [docs/PRODUCT_DELIVERY.md](docs/PRODUCT_DELIVERY.md) for complete arguments, supported platforms, artifact names, checksums, and deployment instructions.
