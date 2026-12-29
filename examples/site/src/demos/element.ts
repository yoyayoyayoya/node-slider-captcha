import "@node-slider-captcha/element";
import type { SliderCaptchaElement } from "@node-slider-captcha/element";
import { getSiteLocale } from "../i18n";
import { demoStrings, panelMarkup, submitCaptchaTicket, updateResult } from "../shared";

export function mount(container: HTMLElement): () => void {
  const s = demoStrings();
  const locale = getSiteLocale();
  const localeAttribute = locale === "en" ? ' locale="en"' : "";
  container.innerHTML = `${panelMarkup("Web Components", "@node-slider-captcha/element")}<slider-captcha${localeAttribute} aria-hidden="true"></slider-captcha>`;
  const widget = container.querySelector<SliderCaptchaElement>("slider-captcha")!;
  const button = container.querySelector<HTMLButtonElement>("[data-open]")!;
  const stateLabel = container.querySelector<HTMLElement>("[data-state]")!;
  const unsubscribe = widget.subscribe((state) => {
    stateLabel.textContent = state;
    button.disabled = state !== "ready";
    button.textContent = state === "ready" ? s.ready : state === "preparing" ? s.preparing : s.complete;
  });
  button.addEventListener("click", async () => {
    const ticket = await widget.open();
    if (!ticket) return;
    updateResult(container, { ok: true, text: s.ticketObtained, ticket });
    updateResult(container, await submitCaptchaTicket(ticket));
  });
  return () => { unsubscribe(); container.innerHTML = ""; };
}
