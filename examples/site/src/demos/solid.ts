import { createEffect, createRoot } from "solid-js";
import { createSliderCaptcha } from "@node-slider-captcha/solid";
import { getSiteLocale } from "../i18n";
import { demoStrings, panelMarkup, submitCaptchaTicket, updateResult } from "../shared";

export function mount(container: HTMLElement): () => void {
  const s = demoStrings();
  const locale = getSiteLocale();
  container.innerHTML = panelMarkup("SolidJS · Signals", "@node-slider-captcha/solid");
  const button = container.querySelector<HTMLButtonElement>("[data-open]")!;
  const stateLabel = container.querySelector<HTMLElement>("[data-state]")!;
  let dispose = (): void => {};
  createRoot((cleanup) => {
    dispose = cleanup;
    const useSliderCaptcha = createSliderCaptcha(locale === "en" ? { locale: "en" } : {});
    const { open, state } = useSliderCaptcha();
    createEffect(() => {
      const current = state();
      stateLabel.textContent = current;
      button.disabled = current !== "ready";
      button.textContent = current === "ready" ? s.ready : current === "preparing" ? s.preparing : s.complete;
    });
    button.addEventListener("click", async () => {
      const ticket = await open();
      if (!ticket) return;
      updateResult(container, { ok: true, text: s.ticketObtained, ticket });
      updateResult(container, await submitCaptchaTicket(ticket));
    });
  });
  return () => { dispose(); container.innerHTML = ""; };
}
