var I=`
:host { all: initial; }
.overlay { position: fixed; inset: 0; z-index: 2147483000; display: grid; place-items: center; padding: 24px; font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
.backdrop { position: absolute; inset: 0; background: rgba(15, 23, 32, 0.62); backdrop-filter: blur(5px); animation: nsc-fade 160ms ease both; }
.positioner { position: relative; z-index: 1; width: min(100%, 440px); animation: nsc-pop 210ms cubic-bezier(.2,.8,.2,1) both; }
.close { position: absolute; top: -14px; right: -12px; z-index: 3; display: grid; width: 38px; height: 38px; padding: 0; place-items: center; border: 1px solid rgba(255,255,255,.8); border-radius: 50%; color: #263541; background: #fffdf9; box-shadow: 0 8px 24px rgba(15,23,32,.22); cursor: pointer; transition: transform 160ms ease, background 160ms ease; }
.close:hover { background: #ffe5d9; transform: rotate(8deg) scale(1.04); }
.close:focus-visible { outline: 3px solid rgba(255,255,255,.72); outline-offset: 3px; }
.close svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.mount { width: 100%; }
@keyframes nsc-fade { from { opacity: 0; } }
@keyframes nsc-pop { from { opacity: 0; transform: translateY(12px) scale(.975); } }
@media (max-width: 520px) { .overlay { padding: 16px; align-items: end; } .positioner { margin-bottom: 8px; } .close { top: -46px; right: 0; } }
@media (prefers-reduced-motion: reduce) { .backdrop, .positioner { animation-duration: .01ms !important; } }
`;function S(s){let e=document.createElement("div");e.setAttribute("data-nsc-captcha-modal",""),e.style.display="none";let t=e.attachShadow({mode:"open"});t.innerHTML=`<style>${I}</style><div class="overlay" role="dialog" aria-modal="true"><div class="backdrop" data-close></div><div class="positioner"><button class="close" type="button" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="mount" data-mount></div></div></div>`;let r=t.querySelector(".overlay"),i=t.querySelector("[data-mount]"),a=t.querySelector(".close");if(!r||!i||!a)throw new Error("Captcha modal template is incomplete");r.setAttribute("aria-label",s.dialogLabel),a.setAttribute("aria-label",s.closeLabel),a.title=s.closeLabel;let l=()=>{},o=!1,c=null,h=p=>{p.key==="Escape"&&o&&(p.preventDefault(),l())};return t.addEventListener("click",p=>{let C=p.target;C instanceof Element&&C.closest("[data-close]")&&l()}),document.body.append(e),{host:e,mount:i,setCancelHandler(p){l=p},show(){o||(o=!0,c=document.activeElement instanceof HTMLElement?document.activeElement:null,e.style.display="block",document.addEventListener("keydown",h),window.requestAnimationFrame(()=>a.focus({preventScroll:!0})))},hide(){o&&(o=!1,e.style.display="none",document.removeEventListener("keydown",h),c?.focus({preventScroll:!0}),c=null)},destroy(){o=!1,document.removeEventListener("keydown",h),e.remove(),c=null}}}var P={widgetLabel:"\u6ED1\u5757\u5B89\u5168\u9A8C\u8BC1",dialogLabel:"\u5B89\u5168\u9A8C\u8BC1",closeLabel:"\u5173\u95ED\u9A8C\u8BC1",title:"\u62D6\u52A8\u6ED1\u5757\u5B8C\u6210\u62FC\u56FE",refreshLabel:"\u6362\u4E00\u9898",loading:"\u6B63\u5728\u751F\u6210\u9898\u76EE\u2026",dragHint:"\u6309\u4F4F\u6ED1\u5757\uFF0C\u5411\u53F3\u62D6\u52A8\u5B8C\u6210\u62FC\u56FE",dragging:"\u7EE7\u7EED\u5411\u53F3\u62D6\u52A8\uFF0C\u8BA9\u62FC\u56FE\u4E0E\u7F3A\u53E3\u91CD\u5408",verifying:"\u6B63\u5728\u5BF9\u9F50\u5E76\u6821\u9A8C\u2026",success:"\u9A8C\u8BC1\u901A\u8FC7\uFF0C\u53EF\u4EE5\u7EE7\u7EED\u64CD\u4F5C",successTimed:s=>`\u9A8C\u8BC1\u901A\u8FC7 \xB7 \u7528\u65F6 ${(s/1e3).toFixed(1)} \u79D2`,rejected:"\u62FC\u56FE\u6CA1\u6709\u8986\u76D6\u7F3A\u53E3\uFF0C\u8BF7\u91CD\u8BD5",retrying:"\u6CA1\u6709\u5BF9\u51C6\uFF0C\u6B63\u5728\u66F4\u6362\u9898\u76EE\u2026",expired:"\u672C\u9898\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u6362\u4E00\u9898",loadError:"\u9898\u76EE\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",verifyError:"\u6821\u9A8C\u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8BD5",rateLimited:"\u64CD\u4F5C\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5",ticketExpired:"\u9A8C\u8BC1\u7968\u636E\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u9A8C\u8BC1",backgroundAlt:"\u5E26\u6709\u62FC\u56FE\u7F3A\u53E3\u7684\u9A8C\u8BC1\u80CC\u666F",pieceAlt:"\u9700\u8981\u62D6\u52A8\u7684\u62FC\u56FE\u5757",sliderLabel:"\u62D6\u52A8\u6ED1\u5757\u5BF9\u9F50\u62FC\u56FE",expiresIn:s=>`${s} \u79D2\u540E\u5931\u6548`,dragValue:s=>`\u5DF2\u62D6\u52A8 ${s}%`},A={widgetLabel:"Slider security check",dialogLabel:"Security verification",closeLabel:"Close verification",title:"Drag the slider to complete the puzzle",refreshLabel:"Get a new challenge",loading:"Creating a challenge\u2026",dragHint:"Drag the slider to the right to fill the gap",dragging:"Keep dragging until the piece covers the gap",verifying:"Checking your answer\u2026",success:"Verified. You can continue.",successTimed:s=>`Verified in ${(s/1e3).toFixed(1)}s`,rejected:"The piece did not cover the gap. Please try again.",retrying:"Not aligned. Loading a new challenge\u2026",expired:"This challenge expired. Please refresh.",loadError:"The challenge could not be loaded. Please retry.",verifyError:"The verification service is unavailable. Please retry.",rateLimited:"Too many attempts. Please wait and try again.",ticketExpired:"The verification ticket expired. Please verify again.",backgroundAlt:"Captcha background with a puzzle gap",pieceAlt:"Puzzle piece to drag",sliderLabel:"Drag to align the puzzle piece",expiresIn:s=>`Expires in ${s}s`,dragValue:s=>`Dragged ${s}%`};function f(s="zh-CN",e={}){return{...s==="en"?A:P,...e}}var n=class extends Error{constructor(e,t,r={}){super(t),this.name="SliderCaptchaError",this.code=e,this.status=r.status,this.cause=r.cause,Object.setPrototypeOf(this,new.target.prototype)}};function y(s){return typeof s=="object"&&s!==null&&!Array.isArray(s)}function u(s){return typeof s=="number"&&Number.isFinite(s)&&s>0}function T(s){return typeof s!="string"||s.length===0||s.length>5e6?!1:/^data:image\/(?:png|webp|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(s)?!0:/^(?:https?:\/\/|blob:|\/(?!\/)|(?:\.{1,2}\/)?[A-Za-z0-9_-][^:]*\.(?:png|webp|jpe?g|gif)(?:[?#].*)?$)/i.test(s)}function M(s){if(!y(s)||!y(s.canvas)||!y(s.pieceBox))return!1;let{challengeId:e,background:t,piece:r,canvas:i,pieceBox:a,expiresInMs:l}=s;return typeof e!="string"||e.length<16||e.length>128||!T(t)||!T(r)||!u(i.width)||!u(i.height)||i.width>4096||i.height>4096||!u(a.width)||!u(a.height)||a.width>i.width||a.height>i.height||typeof a.top!="number"||!Number.isFinite(a.top)||a.top<0||a.top+a.height>i.height?!1:u(l)}function R(s){return!y(s)||typeof s.success!="boolean"?!1:s.success===!1?typeof s.code=="string":typeof s.ticket=="string"&&s.ticket.length>=16&&s.ticket.length<=512&&u(s.expiresInMs)}function E(s,e){if(/^https?:\/\//i.test(e))return e;let t=s.replace(/\/+$/,""),r=e.replace(/^\/+/,"");return`${t}/${r}`}var x=class{constructor(e){this.options=e;this.challengeUrl=E(e.baseUrl,e.challengePath),this.verifyUrl=E(e.baseUrl,e.verifyPath)}async createChallenge(e){let t=this.headers();t.delete("Content-Type");let r=await this.request(this.challengeUrl,{method:"POST",headers:t,signal:e});if(!M(r))throw new n("INVALID_RESPONSE","Challenge response failed validation");return r}async verify(e,t){let r=this.headers();r.set("Content-Type","application/json");let i=await this.request(this.verifyUrl,{method:"POST",headers:r,body:JSON.stringify(e),signal:t});if(!R(i))throw new n("INVALID_RESPONSE","Verification response failed validation");return i}headers(){let e=new Headers(this.options.requestInit?.headers);return e.has("Accept")||e.set("Accept","application/json"),e}async request(e,t){let r;try{r=await this.options.fetchImpl(e,{...this.options.requestInit,...t})}catch(a){throw t.signal?.aborted?a:new n("NETWORK_ERROR","Could not reach the captcha service",{cause:a})}let i;try{i=await r.json()}catch(a){throw r.ok?new n("INVALID_RESPONSE","Captcha service returned invalid JSON",{status:r.status,cause:a}):this.httpError(r.status,a)}if(!r.ok)throw this.httpError(r.status);return i}httpError(e,t){if(e===429)return new n("RATE_LIMITED","Captcha request was rate limited",{status:e});if(e>=500)return new n("SERVER_ERROR",`Captcha service returned HTTP ${e}`,{status:e});let r={status:e};return t!==void 0&&(r.cause=t),new n("HTTP_ERROR",`Captcha service returned HTTP ${e}`,r)}};var L=`
:host {
  --nsc-font: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  --nsc-background: #fffdf9;
  --nsc-surface: #ede9e1;
  --nsc-ink: #17202b;
  --nsc-muted: #68717d;
  --nsc-border: rgba(30, 39, 50, 0.1);
  --nsc-accent: #ee6c4d;
  --nsc-accent-strong: #cf4c2e;
  --nsc-success: #16856a;
  --nsc-danger: #c84b43;
  --nsc-radius: 24px;
  --nsc-stage-radius: 16px;
  --nsc-track-height: 56px;
  --nsc-thumb-width: 56px;
  --nsc-max-width: 440px;
  --nsc-shadow: 0 24px 60px rgba(58, 45, 30, 0.12), 0 4px 15px rgba(58, 45, 30, 0.06);
  display: block;
  width: 100%;
  color: var(--nsc-ink);
  font-family: var(--nsc-font);
  font-synthesis: none;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}

*, *::before, *::after { box-sizing: border-box; }
button { font: inherit; }

.card {
  width: 100%;
  max-width: var(--nsc-max-width);
  margin: 0 auto;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: var(--nsc-radius);
  background: var(--nsc-background);
  box-shadow: var(--nsc-shadow);
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.kicker {
  margin: 0 0 6px;
  color: var(--nsc-accent-strong);
  font-size: 10px;
  font-weight: 780;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.title { margin: 0; color: var(--nsc-ink); font-size: 20px; font-weight: 760; line-height: 1.35; letter-spacing: -0.025em; }

.refresh {
  display: grid;
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  padding: 0;
  place-items: center;
  border: 1px solid var(--nsc-border);
  border-radius: 12px;
  color: #55616e;
  background: #f8f5ef;
  cursor: pointer;
  transition: transform 180ms ease, color 180ms ease, background 180ms ease;
}

.refresh:hover:not(:disabled) { color: var(--nsc-accent-strong); background: #ffe5d9; transform: rotate(24deg); }
.refresh:focus-visible, .thumb:focus-visible { outline: 3px solid rgba(29, 52, 68, 0.34); outline-offset: 3px; }
.refresh:disabled { opacity: 0.45; cursor: wait; }
.refresh svg, .thumb svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

.stage {
  position: relative;
  width: 100%;
  aspect-ratio: 320 / 200;
  overflow: hidden;
  border-radius: var(--nsc-stage-radius);
  background: #e8e1d6;
  box-shadow: inset 0 0 0 1px rgba(20, 31, 42, 0.1), 0 10px 25px rgba(34, 45, 56, 0.12);
  isolation: isolate;
  touch-action: none;
  user-select: none;
}

.stage::after {
  position: absolute;
  inset: 0;
  z-index: 3;
  border-radius: inherit;
  box-shadow: inset 0 0 0 2px transparent;
  content: "";
  pointer-events: none;
  transition: box-shadow 220ms ease;
}

.stage[data-state="success"]::after { box-shadow: inset 0 0 0 3px rgba(54, 199, 158, 0.82); }
.stage[data-state="error"] { animation: nsc-shake 360ms ease; }
.background { display: block; width: 100%; height: 100%; object-fit: fill; pointer-events: none; user-select: none; }

.piece {
  position: absolute;
  z-index: 2;
  display: block;
  max-width: none;
  pointer-events: none;
  user-select: none;
  will-change: left, filter;
  filter: drop-shadow(0 5px 5px rgba(10, 18, 28, 0.46)) drop-shadow(0 0 1px rgba(255, 255, 255, 0.72));
  transition: filter 180ms ease;
}

.stage[data-state="dragging"] .piece { filter: drop-shadow(0 8px 8px rgba(10, 18, 28, 0.52)) drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.92)); }
.stage[data-state="success"] .piece { filter: drop-shadow(0 4px 5px rgba(10, 18, 28, 0.32)) drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.92)); }

.veil {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  color: #4e5b68;
  background: rgba(246, 242, 234, 0.86);
  font-size: 13px;
  font-weight: 650;
  text-align: center;
  backdrop-filter: blur(5px);
  transition: opacity 180ms ease, visibility 180ms ease;
}

.stage[data-state="idle"] .veil,
.stage[data-state="dragging"] .veil,
.stage[data-state="verifying"] .veil,
.stage[data-state="success"] .veil { opacity: 0; visibility: hidden; }
.stage[data-state="error"] .veil { color: var(--nsc-danger); background: rgba(255, 244, 240, 0.72); opacity: 1; visibility: visible; }

.spinner {
  flex: 0 0 auto;
  width: 17px;
  height: 17px;
  border: 2px solid rgba(78, 91, 104, 0.22);
  border-top-color: var(--nsc-accent);
  border-radius: 50%;
  animation: nsc-spin 700ms linear infinite;
}

.stage[data-state="error"] .spinner { border-color: rgba(200, 75, 67, 0.25); border-top-color: var(--nsc-danger); animation: none; }
.slider-area { margin-top: 18px; }

.track {
  position: relative;
  height: var(--nsc-track-height);
  overflow: hidden;
  border: 1px solid var(--nsc-border);
  border-radius: 17px;
  background: var(--nsc-surface);
  box-shadow: inset 0 2px 5px rgba(36, 43, 50, 0.07);
  user-select: none;
}

.fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--nsc-thumb-width) / 2);
  border-radius: 16px;
  background: linear-gradient(90deg, #ffd9c9, #ffece3);
  pointer-events: none;
}

.track-label {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding-left: calc(var(--nsc-thumb-width) * 0.32);
  color: #747b83;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  pointer-events: none;
  transition: opacity 160ms ease;
}

.card[data-state="dragging"] .track-label,
.card[data-state="verifying"] .track-label,
.card[data-state="success"] .track-label { opacity: 0; }

.thumb {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  display: grid;
  width: var(--nsc-thumb-width);
  height: 100%;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 16px;
  color: #fff;
  background: linear-gradient(145deg, #ff8868, var(--nsc-accent-strong));
  box-shadow: 0 6px 16px rgba(207, 76, 46, 0.32), inset 0 1px rgba(255, 255, 255, 0.34);
  cursor: grab;
  touch-action: none;
  user-select: none;
  will-change: transform;
  transition: box-shadow 180ms ease, background 180ms ease;
}

.thumb:hover:not(:disabled) { box-shadow: 0 8px 20px rgba(207, 76, 46, 0.4), inset 0 1px rgba(255, 255, 255, 0.34); }
.thumb.dragging { cursor: grabbing; box-shadow: 0 9px 24px rgba(207, 76, 46, 0.46), inset 0 1px rgba(255, 255, 255, 0.34); }
.thumb.verifying { background: linear-gradient(145deg, #f29a80, #dd6a50); cursor: wait; }
.thumb.success { background: linear-gradient(145deg, #35b994, #117b62); box-shadow: 0 6px 16px rgba(17, 123, 98, 0.3), inset 0 1px rgba(255, 255, 255, 0.34); }
.thumb-check { display: none; stroke-width: 2.6 !important; }
.thumb.success .thumb-arrows { display: none; }
.thumb.success .thumb-check { display: block; animation: nsc-check-pop 260ms 180ms cubic-bezier(.2, .9, .3, 1.3) both; }
.thumb.error { background: linear-gradient(145deg, #db756d, #b6423b); }
.thumb:disabled { cursor: default; }

.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 22px;
  margin-top: 13px;
  padding: 0 2px;
}

.status { display: inline-flex; align-items: center; gap: 8px; min-width: 0; color: var(--nsc-muted); font-size: 12px; font-weight: 620; }
.status-dot { flex: 0 0 auto; width: 6px; height: 6px; border-radius: 50%; background: #a3a8ae; }
.status[data-tone="info"] .status-dot { background: #d9865c; }
.status[data-tone="success"] { color: var(--nsc-success); }
.status[data-tone="success"] .status-dot { background: var(--nsc-success); box-shadow: 0 0 0 3px rgba(22, 133, 106, 0.12); }
.status[data-tone="error"] { color: var(--nsc-danger); }
.status[data-tone="error"] .status-dot { background: var(--nsc-danger); }
.ttl { flex: 0 0 auto; color: #8b8f95; font-size: 11px; font-variant-numeric: tabular-nums; }

@keyframes nsc-spin { to { transform: rotate(360deg); } }
@keyframes nsc-rise { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: translateY(0); } }
@keyframes nsc-shake { 20% { transform: translateX(-4px); } 40% { transform: translateX(4px); } 60% { transform: translateX(-2px); } 80% { transform: translateX(2px); } }
@keyframes nsc-check-pop { from { opacity: 0; transform: scale(.45) rotate(-10deg); } to { opacity: 1; transform: scale(1) rotate(0); } }

@media (max-width: 520px) {
  :host { --nsc-track-height: 54px; --nsc-thumb-width: 52px; }
  .card { padding: 18px; }
  .title { font-size: 18px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;var m=1e4,w=3e5,O=700,D=1200,_=`
  <section class="card" part="card" data-role="card" data-state="loading">
    <header class="header">
      <div>
        <p class="kicker" data-role="kicker"></p>
        <h2 class="title" data-role="title"></h2>
      </div>
      <button class="refresh" part="refresh" type="button" data-role="refresh">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8.1 8.1 0 0 0-15.5-2M4 4v5h5M4 13a8.1 8.1 0 0 0 15.5 2M20 20v-5h-5"/></svg>
      </button>
    </header>
    <div class="stage" part="stage" data-state="loading" data-role="stage">
      <img class="background" part="background" data-role="background" draggable="false" />
      <img class="piece" part="piece" data-role="piece" draggable="false" />
      <div class="veil" part="veil" data-role="veil"><span class="spinner" aria-hidden="true"></span><span data-role="veil-text"></span></div>
    </div>
    <div class="slider-area">
      <div class="track" part="track" data-role="track">
        <div class="fill" data-role="fill" aria-hidden="true"></div>
        <span class="track-label" data-role="track-label" aria-hidden="true"></span>
        <button class="thumb" part="thumb" type="button" role="slider" data-role="thumb" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <svg class="thumb-arrows" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/><path d="m5 6 6 6-6 6" opacity=".45"/></svg>
          <svg class="thumb-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.4 4.4L19 7.3"/></svg>
        </button>
      </div>
    </div>
    <div class="status-row">
      <div class="status" part="status" data-role="status" data-tone="neutral" role="status" aria-live="polite"><span class="status-dot" aria-hidden="true"></span><span data-role="status-text"></span></div>
      <span class="ttl" part="ttl" data-role="ttl"></span>
    </div>
  </section>
`;function d(s,e){let t=s.querySelector(e);if(!t)throw new Error(`Missing SDK template element: ${e}`);return t}function g(s,e,t){return Math.min(t,Math.max(e,s))}function k(s){return{ticket:s.ticket,expiresInMs:s.expiresInMs,challengeId:s.challengeId}}var b=class{constructor(e){this.domListeners=new AbortController;this.waiters=new Set;this.resizeObserver=null;this.tickTimer=null;this.retryTimer=null;this.successTimer=null;this.activeController=null;this.generation=0;this._state="loading";this.current=null;this.currentTicket=null;this.ticketExpiresAt=0;this.drag=null;this.keyboardStartedAt=null;this.isDestroyed=!1;if(typeof document>"u")throw new n("INVALID_CONTAINER","SliderCaptcha requires a browser DOM");this.options=e,this.messages=f(e.locale,e.messages);let t;try{t=typeof e.container=="string"?document.querySelector(e.container):e.container}catch(a){throw new n("INVALID_CONTAINER","Invalid container selector",{cause:a})}if(!(t instanceof HTMLElement))throw new n("INVALID_CONTAINER","Captcha container was not found");let r=e.fetch??((a,l)=>globalThis.fetch(a,l)),i={baseUrl:e.baseUrl??"",challengePath:e.challengePath??"/api/captcha/slider",verifyPath:e.verifyPath??"/api/captcha/slider/verify",fetchImpl:r};e.requestInit&&(i.requestInit=e.requestInit),this.client=new x(i),this.element=document.createElement("div"),this.element.setAttribute("data-nsc-slider-captcha",""),this.element.style.display="block",t.append(this.element),this.shadow=this.element.attachShadow({mode:"open"}),this.shadow.innerHTML=`<style>${L}</style>${_}`,this.els={card:d(this.shadow,"[data-role='card']"),kicker:d(this.shadow,"[data-role='kicker']"),title:d(this.shadow,"[data-role='title']"),refresh:d(this.shadow,"[data-role='refresh']"),stage:d(this.shadow,"[data-role='stage']"),background:d(this.shadow,"[data-role='background']"),piece:d(this.shadow,"[data-role='piece']"),veil:d(this.shadow,"[data-role='veil']"),veilText:d(this.shadow,"[data-role='veil-text']"),track:d(this.shadow,"[data-role='track']"),fill:d(this.shadow,"[data-role='fill']"),trackLabel:d(this.shadow,"[data-role='track-label']"),thumb:d(this.shadow,"[data-role='thumb']"),status:d(this.shadow,"[data-role='status']"),statusText:d(this.shadow,"[data-role='status-text']"),ttl:d(this.shadow,"[data-role='ttl']")},this.applyMessages(),this.bindEvents(),this.tickTimer=window.setInterval(()=>this.updateTtl(),250),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(()=>this.renderProgress()),this.resizeObserver.observe(this.els.stage),this.resizeObserver.observe(this.els.track)),this.refresh().catch(()=>{})}get state(){return this._state}get ticket(){return!this.currentTicket||this.ticketExpiresAt<=Date.now()?null:k(this.currentTicket)}async refresh(){if(this.isDestroyed)throw this.destroyedError();let e=++this.generation,t=new AbortController;this.activeController?.abort(),this.activeController=t,this.clearRetryTimer(),this.deliverPendingSuccess(),this.drag=null,this.current=null,this.currentTicket=null,this.ticketExpiresAt=0,this.resetForLoading(),this.setState("loading"),this.setStatus(this.messages.loading,"neutral");try{let r=await this.client.createChallenge(t.signal);if(!this.isCurrent(e,t)||(await this.loadImages(r),!this.isCurrent(e,t)))return;this.current={data:r,progressBps:0,expiresAt:Date.now()+r.expiresInMs},this.renderProgress(0),this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral"),this.updateTtl()}catch(r){if(!this.isCurrent(e,t))return;let i=this.normalizeError(r,"INVALID_RESPONSE"),a=i.code==="RATE_LIMITED"?this.messages.rateLimited:this.messages.loadError;throw this.setState("error"),this.els.veilText.textContent=a,this.setStatus(a,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onError?.(i)),i}}waitForTicket(e={}){if(this.isDestroyed)return Promise.reject(this.destroyedError());let t=this.ticket;return t?Promise.resolve(t):e.signal?.aborted?Promise.reject(new n("ABORTED","Waiting for a ticket was aborted")):new Promise((r,i)=>{let a=e.signal,l=()=>a?.removeEventListener("abort",c),o={resolve:h=>{l(),r(k(h))},reject:h=>{l(),i(h)}},c=()=>{this.waiters.delete(o),l(),i(new n("ABORTED","Waiting for a ticket was aborted"))};a?.addEventListener("abort",c,{once:!0}),this.waiters.add(o)})}destroy(){if(this.isDestroyed)return;this.isDestroyed=!0,this.generation+=1,this.activeController?.abort(),this.activeController=null,this.clearRetryTimer(),this.clearSuccessTimer(),this.tickTimer!==null&&(window.clearInterval(this.tickTimer),this.tickTimer=null),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.domListeners.abort(),this.drag=null,this.current=null,this.currentTicket=null;let e=this.destroyedError();for(let t of[...this.waiters])t.reject(e);this.waiters.clear(),this.setState("destroyed"),this.element.remove()}cancel(){if(!this.isDestroyed&&this._state!=="success"){if(this._state==="verifying"){this.activeController?.abort(),this.refresh().catch(()=>{});return}this.drag&&(this.releaseCapture(this.drag.pointerId),this.drag=null),this._state==="dragging"&&(this.setProgress(0),this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral"))}}applyMessages(){this.els.card.setAttribute("aria-label",this.messages.widgetLabel),this.els.kicker.textContent=this.messages.widgetLabel,this.els.title.textContent=this.messages.title,this.els.refresh.setAttribute("aria-label",this.messages.refreshLabel),this.els.refresh.title=this.messages.refreshLabel,this.els.background.alt=this.messages.backgroundAlt,this.els.piece.alt=this.messages.pieceAlt,this.els.trackLabel.textContent=this.messages.dragHint,this.els.thumb.setAttribute("aria-label",this.messages.sliderLabel),this.els.thumb.setAttribute("aria-valuetext",this.messages.dragValue(0))}bindEvents(){let e=this.domListeners.signal;this.els.refresh.addEventListener("click",()=>{this.refresh().catch(()=>{})},{signal:e}),this.els.thumb.addEventListener("pointerdown",t=>this.onPointerDown(t),{signal:e}),this.els.thumb.addEventListener("pointermove",t=>this.onPointerMove(t),{signal:e}),this.els.thumb.addEventListener("pointerup",t=>this.onPointerUp(t),{signal:e}),this.els.thumb.addEventListener("pointercancel",t=>this.onPointerCancel(t),{signal:e}),this.els.thumb.addEventListener("keydown",t=>this.onKeyDown(t),{signal:e})}resetForLoading(){this.els.veilText.textContent=this.messages.loading,this.els.ttl.textContent="",this.els.background.removeAttribute("src"),this.els.piece.removeAttribute("src"),this.els.piece.style.width="0px",this.els.piece.style.height="0px",this.els.piece.style.left="0px",this.els.piece.style.top="0px",this.els.thumb.style.transform="translate3d(0, 0, 0)",this.els.fill.style.width=`${this.els.thumb.offsetWidth/2}px`,this.els.thumb.setAttribute("aria-valuenow","0"),this.els.thumb.setAttribute("aria-valuetext",this.messages.dragValue(0))}async loadImages(e){this.els.background.src=e.background,this.els.piece.src=e.piece;try{let t=r=>typeof r.decode=="function"?r.decode():Promise.resolve();await Promise.all([t(this.els.background),t(this.els.piece)])}catch(t){throw new n("INVALID_RESPONSE","Challenge images could not be decoded",{cause:t})}}setState(e){this._state=e,this.els.card.dataset.state=e,this.els.stage.dataset.state=e,this.els.stage.setAttribute("aria-busy",String(e==="loading"||e==="verifying"));let t=e==="idle"||e==="dragging";this.els.thumb.disabled=!t,this.els.thumb.setAttribute("aria-disabled",String(!t)),this.els.thumb.classList.toggle("dragging",e==="dragging"),this.els.thumb.classList.toggle("verifying",e==="verifying"),this.els.thumb.classList.toggle("success",e==="success"),this.els.thumb.classList.toggle("error",e==="error"),this.els.refresh.disabled=e==="loading"||e==="destroyed",this.invoke(()=>this.options.onStateChange?.(e))}setStatus(e,t){this.els.status.dataset.tone=t,this.els.statusText.textContent=e}get maxThumbTravel(){return Math.max(1,this.els.track.clientWidth-this.els.thumb.offsetWidth)}renderProgress(e){let t=this.current;if(!t)return;let r=g(e??t.progressBps/m,0,1),{data:i}=t,a=this.els.stage.clientWidth/i.canvas.width,l=i.canvas.width-i.pieceBox.width;this.els.piece.style.width=`${i.pieceBox.width*a}px`,this.els.piece.style.height=`${i.pieceBox.height*a}px`,this.els.piece.style.top=`${i.pieceBox.top*a}px`,this.els.piece.style.left=`${r*l*a}px`;let o=r*this.maxThumbTravel;this.els.thumb.style.transform=`translate3d(${o}px, 0, 0)`,this.els.fill.style.width=`${this.els.thumb.offsetWidth/2+o}px`;let c=Math.round(r*100);this.els.thumb.setAttribute("aria-valuenow",String(c)),this.els.thumb.setAttribute("aria-valuetext",this.messages.dragValue(c))}setProgress(e){this.current&&(this.current.progressBps=g(Math.round(e),0,m),this.renderProgress(this.current.progressBps/m))}addTrailPoint(e,t){if(!t||!this.current)return;let r={p:this.current.progressBps,t:g(Math.round(e),0,w)},i=t.trail[t.trail.length-1];i&&i.p===r.p&&i.t===r.t||(t.trail.length>=79?t.trail[t.trail.length-1]=r:t.trail.push(r))}onPointerDown(e){if(!(this._state!=="idle"||!this.current)&&!(e.pointerType==="mouse"&&e.button!==0)){e.preventDefault(),this.drag={pointerId:e.pointerId,startClientX:e.clientX,startedAt:performance.now(),lastSampleAt:-100,trail:[{p:0,t:0}]},this.keyboardStartedAt=null;try{this.els.thumb.setPointerCapture(e.pointerId)}catch{}this.setState("dragging"),this.setStatus(this.messages.dragging,"info")}}onPointerMove(e){if(!this.drag||e.pointerId!==this.drag.pointerId||!this.current)return;e.preventDefault();let t=g(e.clientX-this.drag.startClientX,0,this.maxThumbTravel);this.setProgress(t/this.maxThumbTravel*m);let r=performance.now()-this.drag.startedAt;r-this.drag.lastSampleAt>=18&&(this.addTrailPoint(r,this.drag),this.drag.lastSampleAt=r)}onPointerUp(e){if(!this.drag||e.pointerId!==this.drag.pointerId||!this.current)return;let t=this.drag;this.drag=null,this.releaseCapture(e.pointerId);let r=g(Math.round(performance.now()-t.startedAt),0,w);if(this.current.progressBps===0){this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral");return}this.addTrailPoint(r,t),this.verifyCurrent(r,t.trail)}onPointerCancel(e){!this.drag||e.pointerId!==this.drag.pointerId||(this.drag=null,this.releaseCapture(e.pointerId),this.setProgress(0),this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral"))}onKeyDown(e){if(this._state!=="idle"||!this.current)return;let t=this.current.progressBps;if(e.key==="ArrowRight")t+=e.shiftKey?500:100;else if(e.key==="ArrowLeft")t-=e.shiftKey?500:100;else if(e.key==="Home")t=0;else if(e.key==="End")t=m;else if(e.key==="Enter"||e.key===" "){if(e.preventDefault(),this.current.progressBps>0){let r=this.keyboardStartedAt===null?void 0:g(Math.round(performance.now()-this.keyboardStartedAt),0,w);this.verifyCurrent(r)}return}else return;e.preventDefault(),this.keyboardStartedAt===null&&(this.keyboardStartedAt=performance.now()),this.setProgress(t),this.setStatus(this.messages.dragging,"info")}releaseCapture(e){try{this.els.thumb.hasPointerCapture(e)&&this.els.thumb.releasePointerCapture(e)}catch{}}async verifyCurrent(e,t){if(this._state!=="idle"&&this._state!=="dragging"||!this.current)return;let r=this.current,i=this.generation,a=new AbortController;this.activeController?.abort(),this.activeController=a,this.setState("verifying"),this.setStatus(this.messages.verifying,"info");let l={challengeId:r.data.challengeId,progressBps:r.progressBps};e!==void 0&&(l.durationMs=e),t!==void 0&&(l.trail=t);try{let o=await this.client.verify(l,a.signal);if(!this.isCurrent(i,a)||this.current!==r)return;if(!o.success){this.handleRejected(i);return}let c={ticket:o.ticket,expiresInMs:o.expiresInMs,challengeId:r.data.challengeId};this.currentTicket=c,this.ticketExpiresAt=Date.now()+o.expiresInMs,this.setState("success"),this.setStatus(this.messages.successTimed(e??0),"success"),this.updateTtl(),this.successTimer=window.setTimeout(()=>{this.successTimer=null,this.deliverCurrentSuccess()},D)}catch(o){if(!this.isCurrent(i,a))return;let c=this.normalizeError(o,"NETWORK_ERROR"),h=this.errorText(c,!0);this.setState("error"),this.els.veilText.textContent=h,this.setStatus(h,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onError?.(c))}}handleRejected(e){let t=this.options.autoRefreshOnFailure??!0;this.setState("error"),this.els.veilText.textContent=t?this.messages.retrying:this.messages.rejected,this.setStatus(this.messages.rejected,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onFailure?.()),t&&this.scheduleRefresh(e)}handleExpired(e){this.drag&&(this.releaseCapture(this.drag.pointerId),this.drag=null),this.current=null,this.setState("error"),this.els.veilText.textContent=this.messages.expired,this.setStatus(this.messages.expired,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onFailure?.()),(this.options.autoRefreshOnFailure??!0)&&this.scheduleRefresh(e)}scheduleRefresh(e){this.clearRetryTimer(),this.retryTimer=window.setTimeout(()=>{this.retryTimer=null,!this.isDestroyed&&this.generation===e&&this.refresh().catch(()=>{})},O)}updateTtl(){if(this.isDestroyed)return;if(this._state==="success"){let t=this.ticketExpiresAt-Date.now();if(t>0)this.els.ttl.textContent=this.messages.expiresIn(Math.ceil(t/1e3));else if(this.currentTicket){this.currentTicket=null;let r=new n("TICKET_EXPIRED","The verification ticket expired");this.setState("error"),this.els.veilText.textContent=this.messages.ticketExpired,this.setStatus(this.messages.ticketExpired,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onError?.(r))}return}if(!this.current||this._state!=="idle"&&this._state!=="dragging")return;let e=this.current.expiresAt-Date.now();if(e<=0){this.handleExpired(this.generation);return}this.els.ttl.textContent=this.messages.expiresIn(Math.ceil(e/1e3))}errorText(e,t){return e.code==="RATE_LIMITED"?this.messages.rateLimited:t?this.messages.verifyError:this.messages.loadError}normalizeError(e,t){return e instanceof n?e:new n(t,"Unexpected captcha SDK error",{cause:e})}isCurrent(e,t){return!this.isDestroyed&&this.generation===e&&!t.signal.aborted}clearRetryTimer(){this.retryTimer!==null&&(window.clearTimeout(this.retryTimer),this.retryTimer=null)}clearSuccessTimer(){this.successTimer!==null&&(window.clearTimeout(this.successTimer),this.successTimer=null)}deliverPendingSuccess(){this.successTimer!==null&&(this.clearSuccessTimer(),this.deliverCurrentSuccess())}deliverCurrentSuccess(){let e=this.currentTicket;if(e){for(let t of[...this.waiters])this.waiters.delete(t),t.resolve(e);this.invoke(()=>this.options.onSuccess?.(k(e)))}}destroyedError(){return new n("DESTROYED","This captcha instance was destroyed")}invoke(e){try{e()}catch(t){console.error("[SliderCaptcha] callback threw an error",t)}}};function H(){let s,e;return{promise:new Promise((r,i)=>{s=r,e=i}),resolve:s,reject:e,abort:new AbortController,settled:!1}}function N(s,e,t){return s==="loading"?e?"opening":"preparing":s==="idle"?e?"presenting":t?"opening":"ready":s==="dragging"?"presenting":s==="verifying"?"verifying":s==="success"?"success":s==="error"&&e&&t?"presenting":"error"}var v=class{constructor(e={}){this.listeners=new Set;this._state="preparing";this.coreState="loading";this.visible=!1;this.pending=null;this.destroyed=!1;if(typeof document>"u")throw new n("INVALID_CONTAINER","SliderCaptcha requires a browser DOM");let t=f(e.locale,e.messages);this.overlay=S({dialogLabel:t.dialogLabel,closeLabel:t.closeLabel}),this.overlay.setCancelHandler(()=>this.cancel());let r={container:this.overlay.mount,autoRefreshOnFailure:!0,onStateChange:i=>{this.coreState=i,this.updateState()},onError:i=>{let a=this.pending;a?this.finishWithError(a,i):this.updateState()}};e.baseUrl!==void 0&&(r.baseUrl=e.baseUrl),e.locale!==void 0&&(r.locale=e.locale),e.messages!==void 0&&(r.messages=e.messages),e.requestInit!==void 0&&(r.requestInit=e.requestInit),e.fetch!==void 0&&(r.fetch=e.fetch),this.runtime=new b(r)}get state(){return this._state}subscribe(e){return this.listeners.add(e),e(this._state),()=>this.listeners.delete(e)}open(){if(this.destroyed)return Promise.reject(new n("DESTROYED","This captcha controller was destroyed"));if(this.pending)return this.pending.promise;let e=H();return this.pending=e,this.visible=!0,this.overlay.show(),this.updateState(),this.runtime.waitForTicket({signal:e.abort.signal}).then(t=>this.finishWithTicket(e,t.ticket)).catch(t=>this.finishWithError(e,t)),this.coreState==="error"&&this.runtime.refresh().catch(()=>{}),e.promise}cancel(){let e=this.pending;if(!e)return;let t=this.coreState;this.settle(e,null),this.visible=!1,this.overlay.hide(),(t==="dragging"||t==="verifying")&&this.runtime.cancel(),this.updateState()}reset(){let e=this.pending;e&&this.settle(e,null),this.visible=!1,this.overlay.hide(),this.coreState="loading",this.emit("preparing"),this.runtime.refresh().catch(()=>{})}destroy(){this.destroyed||(this.destroyed=!0,this.pending&&this.settle(this.pending,null),this.listeners.clear(),this.overlay.setCancelHandler(()=>{}),this.runtime.destroy(),this.overlay.destroy())}settle(e,t){e.settled||(e.settled=!0,this.pending===e&&(this.pending=null),e.abort.abort(),e.resolve(t))}finishWithTicket(e,t){this.pending===e&&(this.visible=!1,this.overlay.hide(),this.settle(e,t),this.runtime.refresh().catch(()=>{}),this.updateState())}finishWithError(e,t){this.pending===e&&(this.visible=!1,this.overlay.hide(),e.settled||(e.settled=!0,this.pending===e&&(this.pending=null),e.abort.abort(),e.reject(t instanceof n?t:new n("NETWORK_ERROR","Unexpected slider captcha error",{cause:t}))),this.updateState())}updateState(){this.emit(N(this.coreState,this.visible,this.pending!==null))}emit(e){if(!(this._state===e&&this.listeners.size===0)){this._state=e;for(let t of[...this.listeners])t(e)}}};function te(s={}){return new v(s)}export{v as NativeSliderCaptchaController,b as SliderCaptcha,n as SliderCaptchaError,te as createSliderCaptcha,f as resolveMessages};
