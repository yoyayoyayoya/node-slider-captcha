import "zone.js";
import "@angular/compiler";
import { ApplicationRef, Component, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { createSliderCaptcha } from "@node-slider-captcha/angular";
import { getSiteLocale } from "../i18n";
import { demoStrings, submitCaptchaTicket } from "../shared";

const useDefaultLocaleCaptcha = createSliderCaptcha();
const useEnglishCaptcha = createSliderCaptcha({ locale: "en" });

class AngularDemoComponent {
  readonly ui = demoStrings();
  readonly captcha = (getSiteLocale() === "en" ? useEnglishCaptcha : useDefaultLocaleCaptcha)();
  readonly message = signal(this.ui.waitingText);
  readonly foot = getSiteLocale() === "zh-CN"
    ? "state 是只读 Angular Signal，组件销毁时由 DestroyRef 自动清理。"
    : "state is a readonly Angular Signal, cleaned up automatically by DestroyRef when the component is destroyed.";

  async getCode(): Promise<void> {
    const ticket = await this.captcha.open();
    if (!ticket) return;
    this.message.set(this.ui.ticketObtained);
    const result = await submitCaptchaTicket(ticket);
    this.message.set(`${result.ok ? this.ui.successLabel : this.ui.failureLabel}: ${result.text}`);
  }
}

Component({
  selector: "app-angular-demo",
  standalone: true,
  template: `
    <section class="demo-panel">
      <header><div><span>Angular · Signal</span><h2>{{ ui.panelTitle }}</h2></div><code>@node-slider-captcha/angular</code></header>
      <div class="demo-context"><span>{{ ui.actionLabel }}</span><b>{{ ui.actionValue }}</b></div>
      <button class="demo-button" type="button" [disabled]="captcha.state() !== 'ready'" (click)="getCode()">{{ captcha.state() === 'ready' ? ui.ready : captcha.state() === 'preparing' ? ui.preparing : ui.complete }}</button>
      <div class="demo-state"><span>SDK state</span><code>{{ captcha.state() }}</code></div>
      <div class="demo-result"><span class="result-light"></span><div><strong>{{ ui.resultTitle }}</strong><p>{{ message() }}</p></div></div>
      <p class="demo-foot">{{ foot }}</p>
    </section>`,
})(AngularDemoComponent);

export async function mount(container: HTMLElement): Promise<() => void> {
  const host = document.createElement("app-angular-demo");
  container.append(host);
  const app: ApplicationRef = await bootstrapApplication(AngularDemoComponent);
  return () => { app.destroy(); container.innerHTML = ""; };
}
