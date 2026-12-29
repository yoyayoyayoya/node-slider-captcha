import { getSiteLocale, onSiteLocaleChange, text } from "./i18n";

export type DeployRuntime = "node" | "docker";
export type DeployPlatform = "linux" | "windows" | "amd64" | "arm64";
export type DeployStorage = "memory" | "redis";
export type DeployProxy = "none" | "nginx";

interface DeployState {
  runtime: DeployRuntime;
  platform: DeployPlatform;
  storage: DeployStorage;
  proxy: DeployProxy;
}

interface DeployStep {
  title: string;
  detail: string;
}

interface DeployPlan {
  label: string;
  platformLabel: string;
  steps: DeployStep[];
  code: string;
  architecture: string[];
}

function sdkComment(): string {
  if (getSiteLocale() === "zh-CN") {
    return `# 业务 SDK 配置
# 仅当页面与验证服务通过同源 /api 反向代理部署时才省略 baseUrl
# 独立验证域名必须填写 baseUrl，并由服务端或网关配置允许跨域
createSliderCaptcha({
  // 仅同源反向代理时省略 baseUrl
  // 默认 zh-CN，无需填写 locale
})`;
  }
  return `# Business SDK configuration
# Omit baseUrl only when the page and verification service share a same-origin /api proxy
# An independent captcha domain needs baseUrl and CORS configured at the gateway or server
createSliderCaptcha({
  // Omit baseUrl only with a same-origin reverse proxy
  locale: "en",
})`;
}

function nginxStep(kind: "native" | "windows" | "docker"): DeployStep {
  if (getSiteLocale() === "zh-CN") {
    return {
      title: "配置 Nginx 同源代理（可选）",
      detail: kind === "docker"
        ? "从仓库复制 deploy/server/nginx.conf.example，修改站点配置后执行 nginx -t && nginx -s reload"
        : "复制发行包内的 deploy/nginx.conf.example，修改站点配置后执行 nginx -t && nginx -s reload",
    };
  }
  return {
    title: "Configure a same-origin Nginx proxy (optional)",
    detail: kind === "docker"
      ? "Copy deploy/server/nginx.conf.example from the repository, edit your site settings, then run nginx -t && nginx -s reload"
      : "Copy deploy/nginx.conf.example from the release, edit your site settings, then run nginx -t && nginx -s reload",
  };
}

function nginxCommands(kind: "native" | "windows" | "docker"): string {
  const zh = getSiteLocale() === "zh-CN";
  if (kind === "windows") {
    return zh ? `# 可选：Windows Nginx 同源反向代理
# 复制发行包内的示例配置，按实际修改 server_name、root（使用正斜杠）与 proxy_pass
Copy-Item .\\deploy\\nginx.conf.example C:\\nginx\\conf\\conf.d\\captcha-app.conf
notepad C:\\nginx\\conf\\conf.d\\captcha-app.conf
C:\\nginx\\nginx.exe -t -p C:\\nginx
C:\\nginx\\nginx.exe -s reload -p C:\\nginx
Invoke-RestMethod http://app.example.com/healthz` : `# Optional: same-origin Nginx proxy on Windows
# Copy the bundled example, then edit server_name, root (forward slashes) and proxy_pass
Copy-Item .\\deploy\\nginx.conf.example C:\\nginx\\conf\\conf.d\\captcha-app.conf
notepad C:\\nginx\\conf\\conf.d\\captcha-app.conf
C:\\nginx\\nginx.exe -t -p C:\\nginx
C:\\nginx\\nginx.exe -s reload -p C:\\nginx
Invoke-RestMethod http://app.example.com/healthz`;
  }
  if (kind === "docker") {
    return zh ? `# 可选：宿主机 Nginx 同源反向代理
# 从仓库复制 deploy/server/nginx.conf.example，按实际修改 server_name、root 与 proxy_pass
# 宿主机 Nginx 转发到 127.0.0.1:3000；同一 Docker 网络则改为 http://node-slider-captcha:3000
sudo cp deploy/server/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
sudo nginx -t && sudo nginx -s reload
curl http://app.example.com/healthz` : `# Optional: same-origin Nginx proxy on the host
# Copy deploy/server/nginx.conf.example from the repository and edit server_name, root and proxy_pass
# Host Nginx proxies to 127.0.0.1:3000; inside the same Docker network use http://node-slider-captcha:3000
sudo cp deploy/server/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
sudo nginx -t && sudo nginx -s reload
curl http://app.example.com/healthz`;
  }
  return zh ? `# 可选：Nginx 同源反向代理
# 复制发行包内的示例配置，按实际修改 server_name、root 与 proxy_pass
sudo cp deploy/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
sudo nginx -t && sudo nginx -s reload
curl http://app.example.com/healthz` : `# Optional: same-origin Nginx proxy
# Copy the bundled example, then edit server_name, root and proxy_pass
sudo cp deploy/nginx.conf.example /etc/nginx/conf.d/captcha-app.conf
sudo nginx -t && sudo nginx -s reload
curl http://app.example.com/healthz`;
}

const envBase = (storage: DeployStorage): string => `NODE_ENV=production
HOST=0.0.0.0
PORT=3000
SERVE_WEB=false
CAPTCHA_STORE=${storage}
${storage === "redis" ? "REDIS_URL=redis://127.0.0.1:6379\n" : ""}CAPTCHA_SERVICE_KEY=replace-with-a-long-random-key
CAPTCHA_TICKET_SCOPE=demo:action`;

function nodeLinux(state: DeployState): DeployPlan {
  const zh = getSiteLocale() === "zh-CN";
  const redis = state.storage === "redis";
  const proxy = state.proxy === "nginx";
  const steps = zh ? [
    { title: "安装并构建服务端", detail: "Node.js 24+，执行 npm ci 与 npm run build" },
    { title: "配置安装密钥和存储", detail: redis ? "CAPTCHA_STORE=redis，并配置 REDIS_URL" : "CAPTCHA_STORE=memory，无外部依赖" },
    { title: redis ? "准备 Redis 6.2+" : "启动单机 API", detail: redis ? "API 的多个实例共享同一个 Redis" : "内存模式只运行一个实例" },
    { title: "检查 /healthz", detail: redis ? "预期 store=redis" : "预期 store=memory" },
  ] : [
    { title: "Install and build the server", detail: "Node.js 24+, run npm ci and npm run build" },
    { title: "Configure the installation key and storage", detail: redis ? "CAPTCHA_STORE=redis with REDIS_URL" : "CAPTCHA_STORE=memory with no external dependency" },
    { title: redis ? "Prepare Redis 6.2+" : "Start the single-instance API", detail: redis ? "Multiple API instances share one Redis" : "Memory mode runs one API instance" },
    { title: "Check /healthz", detail: redis ? "Expect store=redis" : "Expect store=memory" },
  ];
  if (proxy) steps.push(nginxStep("native"));
  const baseCode = zh ? `# 1. 构建并启动自己的验证服务
npm ci
npm run build
cp .env.example .env

# .env
${envBase(state.storage)}
${redis ? "\n# 本机还没有 Redis 时可用 Docker 启动\ndocker run -d --name captcha-redis --restart unless-stopped -p 6379:6379 redis:7-alpine\n" : ""}
# 2. 启动服务并验证
npm start
curl http://127.0.0.1:3000/healthz
` : `# 1. Build and start your own verification service
npm ci
npm run build
cp .env.example .env

# .env
${envBase(state.storage)}
${redis ? "\n# If Redis is not installed locally, start one with Docker\ndocker run -d --name captcha-redis --restart unless-stopped -p 6379:6379 redis:7-alpine\n" : ""}
# 2. Start the service and verify
npm start
curl http://127.0.0.1:3000/healthz
`;
  return {
    label: `Node.js · Linux · ${state.storage}`,
    platformLabel: text("运行平台", "Platform"),
    steps,
    code: baseCode + (proxy ? `\n\n${nginxCommands("native")}` : "") + `\n\n${sdkComment()}`,
    architecture: proxy
      ? (zh
        ? ["业务页面 / 静态 Web", "→", "Nginx / HTTPS", "→", "Node.js 验证服务", "＋", redis ? "Redis 6.2+" : "memory"]
        : ["Business page / static web", "→", "Nginx / HTTPS", "→", "Node.js verification service", "＋", redis ? "Redis 6.2+" : "memory"])
      : (zh
        ? ["业务前端 / SDK", "→", "Node.js API :3000", "＋", redis ? "Redis 6.2+" : "memory"]
        : ["Frontend / SDK", "→", "Node.js API :3000", "＋", redis ? "Redis 6.2+" : "memory"]),
  };
}

function nodeWindows(state: DeployState): DeployPlan {
  const zh = getSiteLocale() === "zh-CN";
  const redis = state.storage === "redis";
  const proxy = state.proxy === "nginx";
  const steps = zh ? [
    { title: "准备 Windows x64 与 Node.js 24+", detail: "原生包已包含 sharp-win32-x64 和 deploy\\start.cmd" },
    { title: "解压并配置 .env", detail: redis ? "Windows 可通过 Docker Desktop 启动 Redis，或连接远程 Redis" : "CAPTCHA_STORE=memory，无需 Redis" },
    { title: "运行 deploy\\start.cmd", detail: "常驻可注册 NSSM、WinSW 或任务计划程序" },
    { title: "用 PowerShell 检查健康状态", detail: "Invoke-RestMethod 访问 /healthz" },
  ] : [
    { title: "Prepare Windows x64 and Node.js 24+", detail: "The native archive already includes sharp-win32-x64 and deploy\\start.cmd" },
    { title: "Extract and configure .env", detail: redis ? "Start Redis through Docker Desktop on Windows, or connect to a remote Redis" : "CAPTCHA_STORE=memory; no Redis required" },
    { title: "Run deploy\\start.cmd", detail: "For a persistent service, register NSSM, WinSW or Task Scheduler" },
    { title: "Check health with PowerShell", detail: "Use Invoke-RestMethod against /healthz" },
  ];
  if (proxy) steps.push(nginxStep("windows"));
  const baseCode = zh ? `# PowerShell · Windows x64
# 原生包已包含 sharp-win32-x64 与 deploy\\start.cmd
Expand-Archive .\\node-slider-captcha-server-1.2.0-win32-x64.zip -DestinationPath .
cd .\\node-slider-captcha-server-1.2.0-win32-x64
Copy-Item .env.example .env
notepad .env

# .env
${envBase(state.storage)}
${redis ? "\n# Windows 没有原生 Redis 时，用 Docker Desktop 启动\ndocker run -d --name captcha-redis --restart unless-stopped -p 6379:6379 redis:7-alpine\n" : ""}
# 启动服务并检查
.\\deploy\\start.cmd
Invoke-RestMethod http://127.0.0.1:3000/healthz

# 常驻服务可选 NSSM / WinSW / 任务计划程序
` : `# PowerShell · Windows x64
# The native archive already includes sharp-win32-x64 and deploy\\start.cmd
Expand-Archive .\\node-slider-captcha-server-1.2.0-win32-x64.zip -DestinationPath .
cd .\\node-slider-captcha-server-1.2.0-win32-x64
Copy-Item .env.example .env
notepad .env

# .env
${envBase(state.storage)}
${redis ? "\n# With no native Redis on Windows, start one with Docker Desktop\ndocker run -d --name captcha-redis --restart unless-stopped -p 6379:6379 redis:7-alpine\n" : ""}
# Start the service and check its health
.\\deploy\\start.cmd
Invoke-RestMethod http://127.0.0.1:3000/healthz

# For a persistent service use NSSM / WinSW / Task Scheduler
`;
  return {
    label: `Node.js · Windows · ${state.storage}`,
    platformLabel: text("运行平台", "Platform"),
    steps,
    code: baseCode + (proxy ? `\n\n${nginxCommands("windows")}` : "") + `\n\n${sdkComment()}`,
    architecture: proxy
      ? (zh
        ? ["业务页面 / 静态 Web", "→", "Nginx / HTTPS", "→", "Windows Node.js 服务", "＋", redis ? "Docker / 远程 Redis" : "memory"]
        : ["Business page / static web", "→", "Nginx / HTTPS", "→", "Windows Node.js service", "＋", redis ? "Docker / remote Redis" : "memory"])
      : (zh
        ? ["业务前端 / SDK", "→", "Windows API :3000", "＋", redis ? "Docker / 远程 Redis" : "memory"]
        : ["Frontend / SDK", "→", "Windows API :3000", "＋", redis ? "Docker / remote Redis" : "memory"]),
  };
}

function docker(state: DeployState): DeployPlan {
  const zh = getSiteLocale() === "zh-CN";
  const arch = state.platform === "arm64" ? "arm64" : "amd64";
  const redis = state.storage === "redis";
  const proxy = state.proxy === "nginx";
  const steps = zh ? [
    { title: "选择 Linux 容器架构", detail: arch === "amd64" ? "适用于常规 x64 服务器；Windows 通过 WSL2 也可运行" : "适用于 arm64 服务器和 Apple Silicon" },
    { title: "构建或导入离线镜像", detail: `镜像标签 node-slider-captcha-server:1.2.0-${arch}` },
    { title: redis ? "创建共享 Docker 网络" : "准备 .env", detail: redis ? "API 与 Redis 容器通过服务名通信" : "默认 memory，API-only，不携带 Web 页面" },
    { title: redis ? "启动 Redis 与 API 容器" : "启动 API 容器", detail: redis ? "CAPTCHA_STORE=redis，REDIS_URL 指向 Redis 容器" : "镜像默认 SERVE_WEB=false" },
  ] : [
    { title: "Choose a Linux container architecture", detail: arch === "amd64" ? "For standard x64 servers; Windows can also run it through WSL2" : "For arm64 servers and Apple Silicon" },
    { title: "Build or import the offline image", detail: `Image tag node-slider-captcha-server:1.2.0-${arch}` },
    { title: redis ? "Create a shared Docker network" : "Prepare .env", detail: redis ? "The API and Redis containers communicate by service name" : "Defaults to memory, API-only, without the web page" },
    { title: redis ? "Start the Redis and API containers" : "Start the API container", detail: redis ? "CAPTCHA_STORE=redis with REDIS_URL pointing at the Redis container" : "The image defaults to SERVE_WEB=false" },
  ];
  if (proxy) steps.push(nginxStep("docker"));
  const baseCode = zh ? `# 离线导入镜像（或执行 docker build --platform linux/${arch}）
docker load -i node-slider-captcha-server-docker-1.2.0-linux-${arch}.tar.gz

# .env
${envBase(state.storage)}
${redis ? "\n# 创建网络并启动 Redis\ndocker network create captcha-net\ndocker run -d --name captcha-redis --network captcha-net --restart unless-stopped redis:7-alpine\n# 将 .env 中 REDIS_URL 改为 redis://captcha-redis:6379\n\n# 启动 API 容器\ndocker run -d --name node-slider-captcha --network captcha-net --restart unless-stopped --env-file .env -p 3000:3000 node-slider-captcha-server:1.2.0-" + arch + "\n\n# 或使用仓库 Compose\ndocker compose -f compose.yaml -f compose.redis.yaml up -d --build" : "\n# 启动 API-only 容器（Windows PowerShell 可直接使用这一行）\ndocker run -d --name node-slider-captcha --restart unless-stopped --env-file .env -p 3000:3000 node-slider-captcha-server:1.2.0-" + arch}

curl http://127.0.0.1:3000/healthz
` : `# Import the offline image (or run docker build --platform linux/${arch})
docker load -i node-slider-captcha-server-docker-1.2.0-linux-${arch}.tar.gz

# .env
${envBase(state.storage)}
${redis ? "\n# Create the network and start Redis\ndocker network create captcha-net\ndocker run -d --name captcha-redis --network captcha-net --restart unless-stopped redis:7-alpine\n# Update REDIS_URL in .env to redis://captcha-redis:6379\n\n# Start the API container\ndocker run -d --name node-slider-captcha --network captcha-net --restart unless-stopped --env-file .env -p 3000:3000 node-slider-captcha-server:1.2.0-" + arch + "\n\n# Or use the repository Compose stack\ndocker compose -f compose.yaml -f compose.redis.yaml up -d --build" : "\n# Start an API-only container (this one-liner works directly in Windows PowerShell)\ndocker run -d --name node-slider-captcha --restart unless-stopped --env-file .env -p 3000:3000 node-slider-captcha-server:1.2.0-" + arch}

curl http://127.0.0.1:3000/healthz
`;
  return {
    label: `Docker · linux/${arch} · ${state.storage}`,
    platformLabel: text("容器架构", "Container architecture"),
    steps,
    code: baseCode + (proxy ? `\n\n${nginxCommands("docker")}` : "") + `\n\n${sdkComment()}`,
    architecture: proxy
      ? (zh
        ? ["业务页面 / 静态 Web", "→", "Nginx / HTTPS", "→", `Docker linux/${arch} API`, "＋", redis ? "Docker Redis" : "memory", arch === "amd64" ? "Windows 宿主机需 Docker Desktop + WSL2" : "Windows/macOS 可运行 Linux 容器"]
        : ["Business page / static web", "→", "Nginx / HTTPS", "→", `Docker linux/${arch} API`, "＋", redis ? "Docker Redis" : "memory", arch === "amd64" ? "Windows hosts need Docker Desktop + WSL2" : "Windows/macOS can run Linux containers"])
      : (zh
        ? ["业务前端 / SDK", "→", `Docker linux/${arch} API :3000`, "＋", redis ? "Docker Redis" : "memory", arch === "amd64" ? "Windows 宿主机需 Docker Desktop + WSL2" : "Windows/macOS 可运行 Linux 容器"]
        : ["Frontend / SDK", "→", `Docker linux/${arch} API :3000`, "＋", redis ? "Docker Redis" : "memory", arch === "amd64" ? "Windows hosts need Docker Desktop + WSL2" : "Windows/macOS can run Linux containers"]),
  };
}

function planFor(state: DeployState): DeployPlan {
  if (state.runtime === "docker") return docker(state);
  return state.platform === "windows" ? nodeWindows(state) : nodeLinux(state);
}

interface Choice {
  value: string;
  label: string;
  detail?: string;
}

function renderChoices(root: HTMLElement, choices: Choice[], selected: string, onSelect: (value: string) => void): void {
  root.replaceChildren();
  for (const choice of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "deploy-option";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(choice.value === selected));
    const label = document.createElement("strong");
    label.textContent = choice.label;
    button.append(label);
    if (choice.detail) {
      const detail = document.createElement("small");
      detail.textContent = choice.detail;
      button.append(detail);
    }
    button.addEventListener("click", () => onSelect(choice.value));
    root.append(button);
  }
}

export function initDeploymentSelector(): void {
  const runtimeRoot = document.querySelector<HTMLElement>("#deployRuntimeOptions");
  const platformRoot = document.querySelector<HTMLElement>("#deployPlatformOptions");
  const storageRoot = document.querySelector<HTMLElement>("#deployStorageOptions");
  const proxyRoot = document.querySelector<HTMLElement>("#deployProxyOptions");
  const platformLabel = document.querySelector<HTMLElement>("#deployPlatformLabel");
  const planLabel = document.querySelector<HTMLElement>("#deployPlanLabel");
  const stepsRoot = document.querySelector<HTMLOListElement>("#deploySteps");
  const codeTitle = document.querySelector<HTMLElement>("#deployCodeTitle");
  const codeRoot = document.querySelector<HTMLElement>("#deployCode");
  const architectureRoot = document.querySelector<HTMLElement>("#deployArchitecture");
  if (!runtimeRoot || !platformRoot || !storageRoot || !proxyRoot || !platformLabel || !planLabel || !stepsRoot || !codeTitle || !codeRoot || !architectureRoot) return;

  const state: DeployState = { runtime: "node", platform: "linux", storage: "memory", proxy: "none" };

  const render = (): void => {
    const zh = getSiteLocale() === "zh-CN";
    renderChoices(runtimeRoot, [
      { value: "node", label: text("Node.js 原生", "Node.js native"), detail: "Linux / Windows" },
      { value: "docker", label: text("Docker 容器", "Docker container"), detail: "linux/amd64 · arm64" },
    ], state.runtime, (value) => {
      state.runtime = value as DeployRuntime;
      state.platform = value === "docker" ? "amd64" : "linux";
      render();
    });

    const platforms: Choice[] = state.runtime === "node"
      ? [{ value: "linux", label: "Linux", detail: "tar.gz · Node 24+" }, { value: "windows", label: "Windows x64", detail: "ZIP · start.cmd" }]
      : [{ value: "amd64", label: "linux/amd64", detail: text("x64 服务器", "x64 servers") }, { value: "arm64", label: "linux/arm64", detail: text("ARM 服务器", "ARM servers") }];
    platformLabel.textContent = state.runtime === "node" ? text("运行平台", "Platform") : text("容器架构", "Container architecture");
    platformRoot.setAttribute("aria-label", platformLabel.textContent);
    renderChoices(platformRoot, platforms, state.platform, (value) => { state.platform = value as DeployPlatform; render(); });

    renderChoices(storageRoot, [
      { value: "memory", label: text("单机内存", "In-memory single instance"), detail: zh ? "memory · 零外部依赖" : "memory · no external dependencies" },
      { value: "redis", label: text("Redis 生产", "Redis production"), detail: zh ? "多实例共享" : "shared across instances" },
    ], state.storage, (value) => { state.storage = value as DeployStorage; render(); });

    renderChoices(proxyRoot, [
      { value: "none", label: text("暂不配置", "Not now"), detail: text("仅启动 API 服务", "API service only") },
      { value: "nginx", label: "Nginx", detail: text("同源 /api 反向代理", "Same-origin /api proxy") },
    ], state.proxy, (value) => { state.proxy = value as DeployProxy; render(); });

    const plan = planFor(state);
    planLabel.textContent = plan.label;
    codeTitle.textContent = plan.label;
    stepsRoot.replaceChildren();
    plan.steps.forEach((step, index) => {
      const item = document.createElement("li");
      const number = document.createElement("b");
      number.textContent = String(index + 1);
      const content = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = step.title;
      const detail = document.createElement("span");
      detail.textContent = step.detail;
      content.append(title, detail);
      item.append(number, content);
      stepsRoot.append(item);
    });
    codeRoot.textContent = plan.code;
    architectureRoot.replaceChildren();
    plan.architecture.forEach((part, index) => {
      const tag = part === "→" || part === "＋" ? "i" : index === 2 ? "b" : index === 4 ? "strong" : index > 4 ? "em" : "span";
      const node = document.createElement(tag);
      node.textContent = part;
      architectureRoot.append(node);
    });
    architectureRoot.dataset.plan = plan.label;
  };

  render();
  onSiteLocaleChange(render);
}
