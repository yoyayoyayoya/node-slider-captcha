import { createApp, defineComponent, h, ref, type App } from "vue";
import { createSliderCaptcha } from "@node-slider-captcha/vue";
import { getSiteLocale } from "../i18n";
import { demoStrings, submitCaptchaTicket } from "../shared";

const Demo = defineComponent({
  setup() {
    const s = demoStrings();
    const locale = getSiteLocale();
    const useSliderCaptcha = createSliderCaptcha(locale === "en" ? { locale: "en" } : {});
    const { open, state } = useSliderCaptcha();
    const message = ref(s.waitingText);
    const foot = locale === "zh-CN"
      ? "state 是只读 Ref，模板渲染函数中读取 state.value 自动保持响应。"
      : "state is a readonly Ref; reading state.value in the render function keeps the template reactive.";
    const getCode = async () => {
      const ticket = await open();
      if (!ticket) return;
      message.value = s.ticketObtained;
      const result = await submitCaptchaTicket(ticket);
      message.value = `${result.ok ? s.successLabel : s.failureLabel}: ${result.text}`;
    };
    return () => h("section", { class: "demo-panel" }, [
      h("header", [h("div", [h("span", "Vue 3 · Composition API"), h("h2", s.panelTitle)]), h("code", "@node-slider-captcha/vue")]),
      h("div", { class: "demo-context" }, [h("span", s.actionLabel), h("b", s.actionValue)]),
      h("button", { class: "demo-button", disabled: state.value !== "ready", onClick: getCode }, state.value === "ready" ? s.ready : state.value === "preparing" ? s.preparing : s.complete),
      h("div", { class: "demo-state" }, [h("span", "SDK state"), h("code", state.value)]),
      h("div", { class: "demo-result" }, [h("span", { class: "result-light" }), h("div", [h("strong", s.resultTitle), h("p", message.value)])]),
      h("p", { class: "demo-foot" }, foot),
    ]);
  },
});

export function mount(container: HTMLElement): () => void {
  const app: App = createApp(Demo);
  app.mount(container);
  return () => { app.unmount(); container.innerHTML = ""; };
}
