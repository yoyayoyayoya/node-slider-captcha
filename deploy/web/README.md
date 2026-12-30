# Node Slider Captcha Web 站点发行包

**简体中文** | [English](README.en.md)

这是可独立部署的静态 Web 站点，不包含 Node.js 验证 API 进程。

## 内容

- `index.html`、`site-assets/`：统一产品长页面、固定章节 Header 与七框架代码/实时运行工作台
- `sdk/`：框架无关 Web SDK 的浏览器 ESM
- `downloads/`：可直接下载的 React vendor JS SDK ZIP 与校验和
- `nginx.conf.example`：静态托管和 API 反向代理示例

当前发行包不包含本地 npm tarball。npm 账号恢复或企业私有 registry 启用后，可把 `npm pack` 生成的 `@node-slider-captcha/web-sdk`、`@node-slider-captcha/react` `.tgz` 作为可选下载物加入 `downloads/npm/`；页面和交付类型已经预留 npm 包说明，但本版本实际提供下载的客户端 SDK 是 vendor JS SDK ZIP。

## 部署

解压发行包并复制到静态服务器目录，例如：

```bash
unzip node-slider-captcha-web-1.3.0.zip
sudo cp -R node-slider-captcha-web-1.3.0/* /var/www/node-slider-captcha-web/
```

Web 发行包是纯静态站点，不连接验证 API 也可以完整访问产品主页、下载 JS SDK 和查看完整源码。

只有需要让在线示例实际提交验证请求时，才需要连接服务端发行包。可选方式：

- 同域部署：由 Nginx、CDN 或其他网关把 `/api/` 转发到服务端发行包，示例见 `nginx.conf.example`；
- 分离部署：让站点使用独立 API 域名，并在前端配置 API 地址和服务端允许的来源。

静态文件本身不要求反向代理，`nginx.conf.example` 只是同域联调的可选配置。

本包以静态文件运行，不需要 Node.js、npm 或 SSR 进程。
