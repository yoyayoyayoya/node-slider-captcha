import { createSliderCaptcha } from "@node-slider-captcha/web-sdk";
import { getSiteLocale } from "../i18n";
import { demoStrings, panelMarkup, submitCaptchaTicket, updateResult, type ActionResult } from "../shared";

export function mount(container: HTMLElement): () => void {
  const s = demoStrings();
  const locale = getSiteLocale();
  container.innerHTML = panelMarkup(locale === "zh-CN" ? "原生 JavaScript · 库无关" : "Vanilla JavaScript · framework-agnostic", "@node-slider-captcha/web-sdk");
  const button = container.querySelector<HTMLButtonElement>("[data-open]")!;
  const state = container.querySelector<HTMLElement>("[data-state]")!;
  const captcha = createSliderCaptcha(locale === "en" ? { locale: "en" } : {});
  const unsubscribe = captcha.subscribe((next) => {
    state.textContent = next;
    button.disabled = next !== "ready";
    button.textContent = next === "ready" ? s.ready : next === "preparing" ? s.preparing : s.complete;
  });
  button.addEventListener("click", async () => {
    const ticket = await captcha.open();
    if (!ticket) return;
    updateResult(container, { ok: true, text: s.ticketObtained, ticket });
    const result: ActionResult = await submitCaptchaTicket(ticket);
    updateResult(container, result);
  });
  return () => { unsubscribe(); captcha.destroy(); container.innerHTML = ""; };
}
