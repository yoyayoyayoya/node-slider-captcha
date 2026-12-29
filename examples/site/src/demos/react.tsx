import { useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createSliderCaptcha } from "@node-slider-captcha/react";
import { getSiteLocale } from "../i18n";
import { demoStrings, panelMarkup, submitCaptchaTicket } from "../shared";

const useDefaultLocaleCaptcha = createSliderCaptcha();
const useEnglishCaptcha = createSliderCaptcha({ locale: "en" });

function ReactDemo(): React.ReactNode {
  const useSliderCaptcha = getSiteLocale() === "en" ? useEnglishCaptcha : useDefaultLocaleCaptcha;
  const { open, state } = useSliderCaptcha();
  return <FrameworkPanel framework="React Hook" packageName="@node-slider-captcha/react" state={state} onOpen={async (ticket) => {
    const value = await open();
    if (!value) return;
    ticket(value);
  }} />;
}

export function mount(container: HTMLElement): () => void {
  container.innerHTML = panelMarkup("React Hook", "@node-slider-captcha/react");
  const root: Root = createRoot(container);
  root.render(<ReactDemo />);
  return () => { root.unmount(); container.innerHTML = ""; };
}

function FrameworkPanel({ framework, packageName, state, onOpen }: { framework: string; packageName: string; state: string; onOpen: (setTicket: (ticket: string) => void) => Promise<void> }): React.ReactNode {
  const s = demoStrings();
  const [result, setResult] = useState(s.waitingText);
  const foot = getSiteLocale() === "zh-CN"
    ? "由 React Hook 适配器实际挂载并与原生 SDK 共用验证服务。"
    : "Mounted by the real React Hook adapter and backed by the same verification service as the native SDK.";
  return (
    <section className="demo-panel" data-react-panel>
      <header><div><span>{framework}</span><h2>{s.panelTitle}</h2></div><code>{packageName}</code></header>
      <div className="demo-context"><span>{s.actionLabel}</span><b>{s.actionValue}</b></div>
      <button
        className="demo-button"
        type="button"
        disabled={state !== "ready"}
        onClick={() => void onOpen(async (ticket) => {
          setResult(s.ticketObtained);
          const next = await submitCaptchaTicket(ticket);
          setResult(`${next.ok ? s.successLabel : s.failureLabel}: ${next.text} · ${ticket.slice(0, 12)}…`);
        })}
      >
        {state === "ready" ? s.ready : state === "preparing" ? s.preparing : s.complete}
      </button>
      <div className="demo-state"><span>SDK state</span><code>{state}</code></div>
      <div className="demo-result"><span className="result-light"></span><div><strong>{s.resultTitle}</strong><p>{result}</p></div></div>
      <p className="demo-foot">{foot}</p>
    </section>
  );
}
