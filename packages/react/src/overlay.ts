const OVERLAY_STYLES = `
:host { all: initial; }
.overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  display: grid;
  place-items: center;
  padding: 24px;
  font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
}
.backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 32, 0.62);
  backdrop-filter: blur(5px);
  animation: nsc-fade 160ms ease both;
}
.positioner {
  position: relative;
  z-index: 1;
  width: min(100%, 440px);
  animation: nsc-pop 210ms cubic-bezier(.2,.8,.2,1) both;
}
.close {
  position: absolute;
  top: -14px;
  right: -12px;
  z-index: 3;
  display: grid;
  width: 38px;
  height: 38px;
  padding: 0;
  place-items: center;
  border: 1px solid rgba(255,255,255,.8);
  border-radius: 50%;
  color: #263541;
  background: #fffdf9;
  box-shadow: 0 8px 24px rgba(15,23,32,.22);
  cursor: pointer;
  transition: transform 160ms ease, background 160ms ease;
}
.close:hover { background: #ffe5d9; transform: rotate(8deg) scale(1.04); }
.close:focus-visible { outline: 3px solid rgba(255,255,255,.72); outline-offset: 3px; }
.close svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.mount { width: 100%; }
@keyframes nsc-fade { from { opacity: 0; } }
@keyframes nsc-pop { from { opacity: 0; transform: translateY(12px) scale(.975); } }
@media (max-width: 520px) {
  .overlay { padding: 16px; align-items: end; }
  .positioner { margin-bottom: 8px; }
  .close { top: -46px; right: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .backdrop, .positioner { animation-duration: .01ms !important; }
}
`;

export interface CaptchaOverlay {
  readonly host: HTMLElement;
  readonly mount: HTMLElement;
  setCancelHandler(handler: () => void): void;
  show(): void;
  hide(): void;
  destroy(): void;
}

export function createCaptchaOverlay(options: { dialogLabel: string; closeLabel: string }): CaptchaOverlay {
  const host = document.createElement("div");
  host.setAttribute("data-nsc-react-modal", "");
  host.style.display = "none";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>${OVERLAY_STYLES}</style>
    <div class="overlay" role="dialog" aria-modal="true">
      <div class="backdrop" data-close></div>
      <div class="positioner">
        <button class="close" type="button" data-close>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
        <div class="mount" data-mount></div>
      </div>
    </div>`;
  const dialog = shadow.querySelector<HTMLElement>(".overlay");
  const mount = shadow.querySelector<HTMLElement>("[data-mount]");
  const closeButton = shadow.querySelector<HTMLButtonElement>(".close");
  if (!dialog || !mount || !closeButton) throw new Error("Captcha modal template is incomplete");
  dialog.setAttribute("aria-label", options.dialogLabel);
  closeButton.setAttribute("aria-label", options.closeLabel);
  closeButton.title = options.closeLabel;

  let cancelHandler = (): void => {};
  let visible = false;
  let previousFocus: HTMLElement | null = null;

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && visible) {
      event.preventDefault();
      cancelHandler();
    }
  };
  shadow.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest("[data-close]")) cancelHandler();
  });
  document.body.append(host);

  return {
    host,
    mount,
    setCancelHandler(handler) {
      cancelHandler = handler;
    },
    show() {
      if (visible) return;
      visible = true;
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      host.style.display = "block";
      document.addEventListener("keydown", onKeyDown);
      window.requestAnimationFrame(() => closeButton.focus({ preventScroll: true }));
    },
    hide() {
      if (!visible) return;
      visible = false;
      host.style.display = "none";
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus({ preventScroll: true });
      previousFocus = null;
    },
    destroy() {
      visible = false;
      document.removeEventListener("keydown", onKeyDown);
      host.remove();
      previousFocus = null;
    },
  };
}
