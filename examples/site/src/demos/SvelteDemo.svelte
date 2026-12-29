<script lang="ts">
  import { createSliderCaptcha } from "@node-slider-captcha/svelte";
  import { getSiteLocale } from "../i18n";
  import { demoStrings, submitCaptchaTicket } from "../shared";

  const locale = getSiteLocale();
  const ui = demoStrings();
  const useSliderCaptcha = createSliderCaptcha(locale === "en" ? { locale: "en" } : {});
  const { open, state: captchaState } = useSliderCaptcha();
  let message = $state(ui.waitingText);
  const foot = locale === "zh-CN"
    ? "state 遵循 Svelte store 契约，通过顶层变量 $captchaState 自动订阅。"
    : "state follows the Svelte store contract and is subscribed automatically through the top-level $captchaState variable.";

  async function getCode() {
    const ticket = await open();
    if (!ticket) return;
    message = ui.ticketObtained;
    const result = await submitCaptchaTicket(ticket);
    message = `${result.ok ? ui.successLabel : ui.failureLabel}: ${result.text}`;
  }
</script>

<section class="demo-panel">
  <header><div><span>Svelte 5 · Readable store</span><h2>{ui.panelTitle}</h2></div><code>@node-slider-captcha/svelte</code></header>
  <div class="demo-context"><span>{ui.actionLabel}</span><b>{ui.actionValue}</b></div>
  <button class="demo-button" type="button" disabled={$captchaState !== "ready"} onclick={getCode}>{$captchaState === "ready" ? ui.ready : $captchaState === "preparing" ? ui.preparing : ui.complete}</button>
  <div class="demo-state"><span>SDK state</span><code>{$captchaState}</code></div>
  <div class="demo-result"><span class="result-light"></span><div><strong>{ui.resultTitle}</strong><p>{message}</p></div></div>
  <p class="demo-foot">{foot}</p>
</section>
