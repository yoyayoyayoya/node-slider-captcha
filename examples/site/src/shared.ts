import { getSiteLocale } from "./i18n";

export interface ActionResult { ok: boolean; text: string; ticket?: string }

export interface DemoStrings {
  panelTitle: string;
  actionLabel: string;
  actionValue: string;
  waitingTitle: string;
  waitingText: string;
  allowedTitle: string;
  incompleteTitle: string;
  resultTitle: string;
  preparing: string;
  ready: string;
  complete: string;
  ticketObtained: string;
  successLabel: string;
  failureLabel: string;
  genericFoot: string;
}

export function demoStrings(): DemoStrings {
  if (getSiteLocale() === "zh-CN") {
    return {
      panelTitle: "模拟受保护业务操作",
      actionLabel: "业务动作",
      actionValue: "protected:action",
      waitingTitle: "等待验证",
      waitingText: "点击按钮后，由当前框架适配 SDK 打开验证弹层。",
      allowedTitle: "业务操作已放行",
      incompleteTitle: "验证流程未完成",
      resultTitle: "业务结果",
      preparing: "验证组件准备中…",
      ready: "执行操作",
      complete: "请完成验证",
      ticketObtained: "已取得票据，正在调用业务接口…",
      successLabel: "成功",
      failureLabel: "失败",
      genericFoot: "点击按钮后实际调用当前框架的适配包；验证与票据协议完全一致。",
    };
  }
  return {
    panelTitle: "Simulate a protected action",
    actionLabel: "Business action",
    actionValue: "protected:action",
    waitingTitle: "Waiting for verification",
    waitingText: "Click the button to let the current framework adapter open the captcha modal.",
    allowedTitle: "Business action allowed",
    incompleteTitle: "Verification incomplete",
    resultTitle: "Business result",
    preparing: "Preparing widget…",
    ready: "Run action",
    complete: "Complete verification",
    ticketObtained: "Ticket received. Calling the business API…",
    successLabel: "Success",
    failureLabel: "Failed",
    genericFoot: "The button calls the real adapter package for this framework; verification and ticket protocols are identical.",
  };
}

export async function submitCaptchaTicket(ticket: string): Promise<ActionResult> {
  const zh = getSiteLocale() === "zh-CN";
  try {
    const response = await fetch("/api/demo/action", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
    });
    const body = (await response.json().catch(() => null)) as { code?: string } | null;
    if (!response.ok) {
      return { ok: false, text: zh ? `业务接口拒绝票据：${body?.code ?? response.status}` : `Business API rejected the ticket: ${body?.code ?? response.status}` };
    }
    return { ok: true, text: zh ? "票据消费成功，业务操作已放行。" : "Ticket consumed. Business action allowed.", ticket };
  } catch {
    return { ok: false, text: zh ? "业务接口不可用，请确认验证服务正在运行。" : "Business API unavailable. Make sure the verification service is running.", ticket };
  }
}

export function resultMarkup(): string {
  const s = demoStrings();
  return `<div class="demo-result" data-result><span class="result-light"></span><div><strong data-result-title>${s.waitingTitle}</strong><p data-result-text>${s.waitingText}</p><code data-result-ticket>—</code></div></div>`;
}

export function panelMarkup(framework: string, packageName: string, foot = demoStrings().genericFoot): string {
  const s = demoStrings();
  return `<section class="demo-panel"><header><div><span>${framework}</span><h2>${s.panelTitle}</h2></div><code>${packageName}</code></header><div class="demo-context"><span>${s.actionLabel}</span><b>${s.actionValue}</b></div><button class="demo-button" data-open type="button">${s.preparing}</button><div class="demo-state"><span>SDK state</span><code data-state>preparing</code></div>${resultMarkup()}<p class="demo-foot">${foot}</p></section>`;
}

export function updateResult(root: ParentNode, result: ActionResult): void {
  const s = demoStrings();
  const panel = root.querySelector<HTMLElement>("[data-result]");
  const title = root.querySelector<HTMLElement>("[data-result-title]");
  const text = root.querySelector<HTMLElement>("[data-result-text]");
  const ticket = root.querySelector<HTMLElement>("[data-result-ticket]");
  panel?.classList.toggle("success", result.ok);
  panel?.classList.toggle("error", !result.ok);
  if (title) title.textContent = result.ok ? s.allowedTitle : s.incompleteTitle;
  if (text) text.textContent = result.text;
  if (ticket) ticket.textContent = result.ticket ?? "—";
}
