import{g as Y}from"./index-CcsqQaw6.js";import{p as K,u as O,s as X,d as G}from"./shared-D8DfYwpI.js";const J=!1,Z=(e,t)=>e===t,B={equals:Z};let z=$;const b=1,S=2,N={owned:null,cleanups:null,context:null,owner:null};var u=null;let E=null,Q=null,l=null,d=null,f=null,D=0;function ee(e,t){const s=l,r=u,i=e.length===0,a=r,n=i?N:{owned:null,cleanups:null,context:a?a.context:null,owner:a},o=i?e:()=>e(te(n));u=n,l=null;try{return k(o,!0)}finally{l=s,u=r}}function te(e){return()=>L(()=>x(e))}function se(e,t){t=t?Object.assign({},B,t):B;const s={value:e,observers:null,observerSlots:null,comparator:t.equals||void 0},r=i=>(typeof i=="function"&&(i=i(s.value)),U(s,i));return[ae.bind(s),r]}function H(e,t,s){z=ce;const r=oe(e,t,!1,b);r.user=!0,f?f.push(r):P(r)}function L(e){if(l===null)return e();const t=l;l=null;try{return e()}finally{l=t}}function re(e){H(()=>L(e))}function ie(e){return u===null||(u.cleanups===null?u.cleanups=[e]:u.cleanups.push(e)),e}function j(e){e.observerSlots=e.observers.map((t,s)=>{const r=t.sources;if(!r)return-1;for(let i=r.length-1;i>=0;i--)if(r[i]===e&&t.sourceSlots&&t.sourceSlots[i]===s)return i;return r.lastIndexOf(e)})}function ae(){if(this.sources&&this.state)if(this.state===b)P(this);else{const e=d;d=null,k(()=>A(this),!1),d=e}if(l){const e=this.observers;if(!e||e[e.length-1]!==l){const t=e?e.length:0;if(l.sources)l.sources.push(this),l.sourceSlots.push(t);else{const s=[this],r=[t];l.sources=s,l.sourceSlots=r}if(e)(!this.observerSlots||this.observerSlots.length!==e.length)&&j(this),e.push(l),this.observerSlots.push(l.sources.length-1);else{const s=[l],r=[l.sources.length-1];this.observers=s,this.observerSlots=r}}}return this.value}function U(e,t,s){let r=e.value;return(!e.comparator||!e.comparator(r,t))&&(e.value=t,e.observers&&e.observers.length&&k(()=>{for(let i=0;i<e.observers.length;i+=1){const a=e.observers[i],n=E&&E.running;n&&E.disposed.has(a),(n?!a.tState:!a.state)&&(a.pure?d.push(a):f.push(a),a.observers&&V(a)),n||(a.state=b)}if(d.length>1e6)throw d=[],new Error},!1)),t}function P(e){if(!e.fn)return;x(e,!0);const t=D;ne(e,e.value,t)}function ne(e,t,s){let r;const i=u,a=l;l=u=e;try{r=e.fn(t)}catch(n){return e.pure&&(e.state=b,e.owned&&e.owned.forEach(o=>x(o)),e.owned=null),e.updatedAt=s+1,q(n)}finally{l=a,u=i}(!e.updatedAt||e.updatedAt<=s)&&(e.updatedAt!=null&&"observers"in e?U(e,r):e.value=r,e.updatedAt=s)}function oe(e,t,s,r=b,i){const a={fn:e,state:r,updatedAt:null,owned:null,sources:null,sourceSlots:null,cleanups:null,value:t,owner:u,context:u?u.context:null,pure:s};return u===null||u!==N&&(u.owned?u.owned.push(a):u.owned=[a]),a}function T(e){if(e.state===0)return;if(e.state===S)return A(e);if(e.suspense&&L(e.suspense.inFallback))return e.suspense.effects.push(e);const t=[e];for(;(e=e.owner)&&(!e.updatedAt||e.updatedAt<D);)e.state&&t.push(e);for(let s=t.length-1;s>=0;s--)if(e=t[s],e.state===b)P(e);else if(e.state===S){const r=d;d=null,k(()=>A(e,t[0]),!1),d=r}}function k(e,t){if(d)return e();let s=!1;t||(d=[]),f?s=!0:f=[],D++;try{const r=e();return le(s),r}catch(r){s||(f=null),d=null,q(r)}}function le(e){if(d&&($(d),d=null),e)return;const t=f;f=null,t.length&&k(()=>z(t),!1)}function $(e){for(let t=0;t<e.length;t++)T(e[t])}function ce(e){let t,s=0;for(t=0;t<e.length;t++){const r=e[t];r.user?e[s++]=r:T(r)}for(t=0;t<s;t++)T(e[t])}function A(e,t){e.state=0;for(let s=0;s<e.sources.length;s+=1){const r=e.sources[s];if(r.sources){const i=r.state;i===b?r!==t&&(!r.updatedAt||r.updatedAt<D)&&T(r):i===S&&A(r,t)}}}function V(e){for(let t=0;t<e.observers.length;t+=1){const s=e.observers[t];s.state||(s.state=S,s.pure?d.push(s):f.push(s),s.observers&&V(s))}}function x(e,t){let s;if(e.sources)for(;e.sources.length;){const r=e.sources.pop(),i=e.sourceSlots.pop(),a=r.observers;if(a&&a.length){(!r.observerSlots||r.observerSlots.length!==a.length)&&j(r);const n=a.pop(),o=r.observerSlots.pop();i<a.length&&(n.sourceSlots[o]=i,a[i]=n,r.observerSlots[i]=o)}!t&&(!a||a.length)}if(e.tOwned){for(s=e.tOwned.length-1;s>=0;s--)x(e.tOwned[s]);delete e.tOwned}if(e.owned){for(s=e.owned.length-1;s>=0;s--)x(e.owned[s]);e.owned=null}if(e.cleanups){for(s=e.cleanups.length-1;s>=0;s--)e.cleanups[s]();e.cleanups=null}e.state=0}function ue(e){return e instanceof Error?e:new Error(typeof e=="string"?e:"Unknown error",{cause:e})}function q(e,t=u){throw ue(e)}var he=`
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
`;function de(e){const t=document.createElement("div");t.setAttribute("data-nsc-captcha-modal",""),t.style.display="none";const s=t.attachShadow({mode:"open"});s.innerHTML=`<style>${he}</style><div class="overlay" role="dialog" aria-modal="true"><div class="backdrop" data-close></div><div class="positioner"><button class="close" type="button" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="mount" data-mount></div></div></div>`;const r=s.querySelector(".overlay"),i=s.querySelector("[data-mount]"),a=s.querySelector(".close");if(!r||!i||!a)throw new Error("Captcha modal template is incomplete");r.setAttribute("aria-label",e.dialogLabel),a.setAttribute("aria-label",e.closeLabel),a.title=e.closeLabel;let n=()=>{},o=!1,g=null;const w=p=>{p.key==="Escape"&&o&&(p.preventDefault(),n())};return s.addEventListener("click",p=>{const R=p.target;R instanceof Element&&R.closest("[data-close]")&&n()}),document.body.append(t),{host:t,mount:i,setCancelHandler(p){n=p},show(){o||(o=!0,g=document.activeElement instanceof HTMLElement?document.activeElement:null,t.style.display="block",document.addEventListener("keydown",w),window.requestAnimationFrame(()=>a.focus({preventScroll:!0})))},hide(){o&&(o=!1,t.style.display="none",document.removeEventListener("keydown",w),g?.focus({preventScroll:!0}),g=null)},destroy(){o=!1,document.removeEventListener("keydown",w),t.remove(),g=null}}}var pe={widgetLabel:"滑块安全验证",dialogLabel:"安全验证",closeLabel:"关闭验证",title:"拖动滑块完成拼图",refreshLabel:"换一题",loading:"正在生成题目…",dragHint:"按住滑块，向右拖动完成拼图",dragging:"继续向右拖动，让拼图与缺口重合",verifying:"正在对齐并校验…",success:"验证通过，可以继续操作",successTimed:e=>`验证通过 · 用时 ${(e/1e3).toFixed(1)} 秒`,rejected:"拼图没有覆盖缺口，请重试",retrying:"没有对准，正在更换题目…",expired:"本题已过期，请换一题",loadError:"题目加载失败，请重试",verifyError:"校验服务暂时不可用，请重试",rateLimited:"操作过于频繁，请稍后再试",ticketExpired:"验证票据已过期，请重新验证",backgroundAlt:"带有拼图缺口的验证背景",pieceAlt:"需要拖动的拼图块",sliderLabel:"拖动滑块对齐拼图",expiresIn:e=>`${e} 秒后失效`,dragValue:e=>`已拖动 ${e}%`},ge={widgetLabel:"Slider security check",dialogLabel:"Security verification",closeLabel:"Close verification",title:"Drag the slider to complete the puzzle",refreshLabel:"Get a new challenge",loading:"Creating a challenge…",dragHint:"Drag the slider to the right to fill the gap",dragging:"Keep dragging until the piece covers the gap",verifying:"Checking your answer…",success:"Verified. You can continue.",successTimed:e=>`Verified in ${(e/1e3).toFixed(1)}s`,rejected:"The piece did not cover the gap. Please try again.",retrying:"Not aligned. Loading a new challenge…",expired:"This challenge expired. Please refresh.",loadError:"The challenge could not be loaded. Please retry.",verifyError:"The verification service is unavailable. Please retry.",rateLimited:"Too many attempts. Please wait and try again.",ticketExpired:"The verification ticket expired. Please verify again.",backgroundAlt:"Captcha background with a puzzle gap",pieceAlt:"Puzzle piece to drag",sliderLabel:"Drag to align the puzzle piece",expiresIn:e=>`Expires in ${e}s`,dragValue:e=>`Dragged ${e}%`};function W(e="zh-CN",t={}){return{...e==="en"?ge:pe,...t}}var c=class extends Error{constructor(e,t,s={}){super(t),this.name="SliderCaptchaError",this.code=e,this.status=s.status,this.cause=s.cause,Object.setPrototypeOf(this,new.target.prototype)}};function C(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function v(e){return typeof e=="number"&&Number.isFinite(e)&&e>0}function M(e){return typeof e!="string"||e.length===0||e.length>5e6?!1:/^data:image\/(?:png|webp|jpeg|gif);base64,[A-Za-z0-9+/=]+$/.test(e)?!0:/^(?:https?:\/\/|blob:|\/(?!\/)|(?:\.{1,2}\/)?[A-Za-z0-9_-][^:]*\.(?:png|webp|jpe?g|gif)(?:[?#].*)?$)/i.test(e)}function fe(e){if(!C(e)||!C(e.canvas)||!C(e.pieceBox))return!1;const{challengeId:t,background:s,piece:r,canvas:i,pieceBox:a,expiresInMs:n}=e;return typeof t!="string"||t.length<16||t.length>128||!M(s)||!M(r)||!v(i.width)||!v(i.height)||i.width>4096||i.height>4096||!v(a.width)||!v(a.height)||a.width>i.width||a.height>i.height||typeof a.top!="number"||!Number.isFinite(a.top)||a.top<0||a.top+a.height>i.height?!1:v(n)}function be(e){return!C(e)||typeof e.success!="boolean"?!1:e.success===!1?typeof e.code=="string":typeof e.ticket=="string"&&e.ticket.length>=16&&e.ticket.length<=512&&v(e.expiresInMs)}function _(e,t){if(/^https?:\/\//i.test(t))return t;const s=e.replace(/\/+$/,""),r=t.replace(/^\/+/,"");return`${s}/${r}`}var me=class{constructor(e){this.options=e,this.challengeUrl=_(e.baseUrl,e.challengePath),this.verifyUrl=_(e.baseUrl,e.verifyPath)}async createChallenge(e){const t=this.headers();t.delete("Content-Type");const s=await this.request(this.challengeUrl,{method:"POST",headers:t,signal:e});if(!fe(s))throw new c("INVALID_RESPONSE","Challenge response failed validation");return s}async verify(e,t){const s=this.headers();s.set("Content-Type","application/json");const r=await this.request(this.verifyUrl,{method:"POST",headers:s,body:JSON.stringify(e),signal:t});if(!be(r))throw new c("INVALID_RESPONSE","Verification response failed validation");return r}headers(){const e=new Headers(this.options.requestInit?.headers);return e.has("Accept")||e.set("Accept","application/json"),e}async request(e,t){let s;try{s=await this.options.fetchImpl(e,{...this.options.requestInit,...t})}catch(i){throw t.signal?.aborted?i:new c("NETWORK_ERROR","Could not reach the captcha service",{cause:i})}let r;try{r=await s.json()}catch(i){throw s.ok?new c("INVALID_RESPONSE","Captcha service returned invalid JSON",{status:s.status,cause:i}):this.httpError(s.status,i)}if(!s.ok)throw this.httpError(s.status);return r}httpError(e,t){if(e===429)return new c("RATE_LIMITED","Captcha request was rate limited",{status:e});if(e>=500)return new c("SERVER_ERROR",`Captcha service returned HTTP ${e}`,{status:e});const s={status:e};return t!==void 0&&(s.cause=t),new c("HTTP_ERROR",`Captcha service returned HTTP ${e}`,s)}},ve=`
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
`,y=1e4,F=3e5,we=700,ye=1200,xe=`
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
`;function h(e,t){const s=e.querySelector(t);if(!s)throw new Error(`Missing SDK template element: ${t}`);return s}function m(e,t,s){return Math.min(s,Math.max(t,e))}function I(e){return{ticket:e.ticket,expiresInMs:e.expiresInMs,challengeId:e.challengeId}}var ke=class{constructor(e){if(this.domListeners=new AbortController,this.waiters=new Set,this.resizeObserver=null,this.tickTimer=null,this.retryTimer=null,this.successTimer=null,this.activeController=null,this.generation=0,this._state="loading",this.current=null,this.currentTicket=null,this.ticketExpiresAt=0,this.drag=null,this.keyboardStartedAt=null,this.isDestroyed=!1,typeof document>"u")throw new c("INVALID_CONTAINER","SliderCaptcha requires a browser DOM");this.options=e,this.messages=W(e.locale,e.messages);let t;try{t=typeof e.container=="string"?document.querySelector(e.container):e.container}catch(i){throw new c("INVALID_CONTAINER","Invalid container selector",{cause:i})}if(!(t instanceof HTMLElement))throw new c("INVALID_CONTAINER","Captcha container was not found");const s=e.fetch??((i,a)=>globalThis.fetch(i,a)),r={baseUrl:e.baseUrl??"",challengePath:e.challengePath??"/api/captcha/slider",verifyPath:e.verifyPath??"/api/captcha/slider/verify",fetchImpl:s};e.requestInit&&(r.requestInit=e.requestInit),this.client=new me(r),this.element=document.createElement("div"),this.element.setAttribute("data-nsc-slider-captcha",""),this.element.style.display="block",t.append(this.element),this.shadow=this.element.attachShadow({mode:"open"}),this.shadow.innerHTML=`<style>${ve}</style>${xe}`,this.els={card:h(this.shadow,"[data-role='card']"),kicker:h(this.shadow,"[data-role='kicker']"),title:h(this.shadow,"[data-role='title']"),refresh:h(this.shadow,"[data-role='refresh']"),stage:h(this.shadow,"[data-role='stage']"),background:h(this.shadow,"[data-role='background']"),piece:h(this.shadow,"[data-role='piece']"),veil:h(this.shadow,"[data-role='veil']"),veilText:h(this.shadow,"[data-role='veil-text']"),track:h(this.shadow,"[data-role='track']"),fill:h(this.shadow,"[data-role='fill']"),trackLabel:h(this.shadow,"[data-role='track-label']"),thumb:h(this.shadow,"[data-role='thumb']"),status:h(this.shadow,"[data-role='status']"),statusText:h(this.shadow,"[data-role='status-text']"),ttl:h(this.shadow,"[data-role='ttl']")},this.applyMessages(),this.bindEvents(),this.tickTimer=window.setInterval(()=>this.updateTtl(),250),typeof ResizeObserver<"u"&&(this.resizeObserver=new ResizeObserver(()=>this.renderProgress()),this.resizeObserver.observe(this.els.stage),this.resizeObserver.observe(this.els.track)),this.refresh().catch(()=>{})}get state(){return this._state}get ticket(){return!this.currentTicket||this.ticketExpiresAt<=Date.now()?null:I(this.currentTicket)}async refresh(){if(this.isDestroyed)throw this.destroyedError();const e=++this.generation,t=new AbortController;this.activeController?.abort(),this.activeController=t,this.clearRetryTimer(),this.deliverPendingSuccess(),this.drag=null,this.current=null,this.currentTicket=null,this.ticketExpiresAt=0,this.resetForLoading(),this.setState("loading"),this.setStatus(this.messages.loading,"neutral");try{const s=await this.client.createChallenge(t.signal);if(!this.isCurrent(e,t)||(await this.loadImages(s),!this.isCurrent(e,t)))return;this.current={data:s,progressBps:0,expiresAt:Date.now()+s.expiresInMs},this.renderProgress(0),this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral"),this.updateTtl()}catch(s){if(!this.isCurrent(e,t))return;const r=this.normalizeError(s,"INVALID_RESPONSE"),i=r.code==="RATE_LIMITED"?this.messages.rateLimited:this.messages.loadError;throw this.setState("error"),this.els.veilText.textContent=i,this.setStatus(i,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onError?.(r)),r}}waitForTicket(e={}){if(this.isDestroyed)return Promise.reject(this.destroyedError());const t=this.ticket;return t?Promise.resolve(t):e.signal?.aborted?Promise.reject(new c("ABORTED","Waiting for a ticket was aborted")):new Promise((s,r)=>{const i=e.signal,a=()=>i?.removeEventListener("abort",o),n={resolve:g=>{a(),s(I(g))},reject:g=>{a(),r(g)}},o=()=>{this.waiters.delete(n),a(),r(new c("ABORTED","Waiting for a ticket was aborted"))};i?.addEventListener("abort",o,{once:!0}),this.waiters.add(n)})}destroy(){if(this.isDestroyed)return;this.isDestroyed=!0,this.generation+=1,this.activeController?.abort(),this.activeController=null,this.clearRetryTimer(),this.clearSuccessTimer(),this.tickTimer!==null&&(window.clearInterval(this.tickTimer),this.tickTimer=null),this.resizeObserver?.disconnect(),this.resizeObserver=null,this.domListeners.abort(),this.drag=null,this.current=null,this.currentTicket=null;const e=this.destroyedError();for(const t of[...this.waiters])t.reject(e);this.waiters.clear(),this.setState("destroyed"),this.element.remove()}cancel(){if(!this.isDestroyed&&this._state!=="success"){if(this._state==="verifying"){this.activeController?.abort(),this.refresh().catch(()=>{});return}this.drag&&(this.releaseCapture(this.drag.pointerId),this.drag=null),this._state==="dragging"&&(this.setProgress(0),this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral"))}}applyMessages(){this.els.card.setAttribute("aria-label",this.messages.widgetLabel),this.els.kicker.textContent=this.messages.widgetLabel,this.els.title.textContent=this.messages.title,this.els.refresh.setAttribute("aria-label",this.messages.refreshLabel),this.els.refresh.title=this.messages.refreshLabel,this.els.background.alt=this.messages.backgroundAlt,this.els.piece.alt=this.messages.pieceAlt,this.els.trackLabel.textContent=this.messages.dragHint,this.els.thumb.setAttribute("aria-label",this.messages.sliderLabel),this.els.thumb.setAttribute("aria-valuetext",this.messages.dragValue(0))}bindEvents(){const e=this.domListeners.signal;this.els.refresh.addEventListener("click",()=>{this.refresh().catch(()=>{})},{signal:e}),this.els.thumb.addEventListener("pointerdown",t=>this.onPointerDown(t),{signal:e}),this.els.thumb.addEventListener("pointermove",t=>this.onPointerMove(t),{signal:e}),this.els.thumb.addEventListener("pointerup",t=>this.onPointerUp(t),{signal:e}),this.els.thumb.addEventListener("pointercancel",t=>this.onPointerCancel(t),{signal:e}),this.els.thumb.addEventListener("keydown",t=>this.onKeyDown(t),{signal:e})}resetForLoading(){this.els.veilText.textContent=this.messages.loading,this.els.ttl.textContent="",this.els.background.removeAttribute("src"),this.els.piece.removeAttribute("src"),this.els.piece.style.width="0px",this.els.piece.style.height="0px",this.els.piece.style.left="0px",this.els.piece.style.top="0px",this.els.thumb.style.transform="translate3d(0, 0, 0)",this.els.fill.style.width=`${this.els.thumb.offsetWidth/2}px`,this.els.thumb.setAttribute("aria-valuenow","0"),this.els.thumb.setAttribute("aria-valuetext",this.messages.dragValue(0))}async loadImages(e){this.els.background.src=e.background,this.els.piece.src=e.piece;try{const t=s=>typeof s.decode=="function"?s.decode():Promise.resolve();await Promise.all([t(this.els.background),t(this.els.piece)])}catch(t){throw new c("INVALID_RESPONSE","Challenge images could not be decoded",{cause:t})}}setState(e){this._state=e,this.els.card.dataset.state=e,this.els.stage.dataset.state=e,this.els.stage.setAttribute("aria-busy",String(e==="loading"||e==="verifying"));const t=e==="idle"||e==="dragging";this.els.thumb.disabled=!t,this.els.thumb.setAttribute("aria-disabled",String(!t)),this.els.thumb.classList.toggle("dragging",e==="dragging"),this.els.thumb.classList.toggle("verifying",e==="verifying"),this.els.thumb.classList.toggle("success",e==="success"),this.els.thumb.classList.toggle("error",e==="error"),this.els.refresh.disabled=e==="loading"||e==="destroyed",this.invoke(()=>this.options.onStateChange?.(e))}setStatus(e,t){this.els.status.dataset.tone=t,this.els.statusText.textContent=e}get maxThumbTravel(){return Math.max(1,this.els.track.clientWidth-this.els.thumb.offsetWidth)}renderProgress(e){const t=this.current;if(!t)return;const s=m(e??t.progressBps/y,0,1),{data:r}=t,i=this.els.stage.clientWidth/r.canvas.width,a=r.canvas.width-r.pieceBox.width;this.els.piece.style.width=`${r.pieceBox.width*i}px`,this.els.piece.style.height=`${r.pieceBox.height*i}px`,this.els.piece.style.top=`${r.pieceBox.top*i}px`,this.els.piece.style.left=`${s*a*i}px`;const n=s*this.maxThumbTravel;this.els.thumb.style.transform=`translate3d(${n}px, 0, 0)`,this.els.fill.style.width=`${this.els.thumb.offsetWidth/2+n}px`;const o=Math.round(s*100);this.els.thumb.setAttribute("aria-valuenow",String(o)),this.els.thumb.setAttribute("aria-valuetext",this.messages.dragValue(o))}setProgress(e){this.current&&(this.current.progressBps=m(Math.round(e),0,y),this.renderProgress(this.current.progressBps/y))}addTrailPoint(e,t){if(!t||!this.current)return;const s={p:this.current.progressBps,t:m(Math.round(e),0,F)},r=t.trail[t.trail.length-1];r&&r.p===s.p&&r.t===s.t||(t.trail.length>=79?t.trail[t.trail.length-1]=s:t.trail.push(s))}onPointerDown(e){if(!(this._state!=="idle"||!this.current)&&!(e.pointerType==="mouse"&&e.button!==0)){e.preventDefault(),this.drag={pointerId:e.pointerId,startClientX:e.clientX,startedAt:performance.now(),lastSampleAt:-100,trail:[{p:0,t:0}]},this.keyboardStartedAt=null;try{this.els.thumb.setPointerCapture(e.pointerId)}catch{}this.setState("dragging"),this.setStatus(this.messages.dragging,"info")}}onPointerMove(e){if(!this.drag||e.pointerId!==this.drag.pointerId||!this.current)return;e.preventDefault();const t=m(e.clientX-this.drag.startClientX,0,this.maxThumbTravel);this.setProgress(t/this.maxThumbTravel*y);const s=performance.now()-this.drag.startedAt;s-this.drag.lastSampleAt>=18&&(this.addTrailPoint(s,this.drag),this.drag.lastSampleAt=s)}onPointerUp(e){if(!this.drag||e.pointerId!==this.drag.pointerId||!this.current)return;const t=this.drag;this.drag=null,this.releaseCapture(e.pointerId);const s=m(Math.round(performance.now()-t.startedAt),0,F);if(this.current.progressBps===0){this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral");return}this.addTrailPoint(s,t),this.verifyCurrent(s,t.trail)}onPointerCancel(e){!this.drag||e.pointerId!==this.drag.pointerId||(this.drag=null,this.releaseCapture(e.pointerId),this.setProgress(0),this.setState("idle"),this.setStatus(this.messages.dragHint,"neutral"))}onKeyDown(e){if(this._state!=="idle"||!this.current)return;let t=this.current.progressBps;if(e.key==="ArrowRight")t+=e.shiftKey?500:100;else if(e.key==="ArrowLeft")t-=e.shiftKey?500:100;else if(e.key==="Home")t=0;else if(e.key==="End")t=y;else if(e.key==="Enter"||e.key===" "){if(e.preventDefault(),this.current.progressBps>0){const s=this.keyboardStartedAt===null?void 0:m(Math.round(performance.now()-this.keyboardStartedAt),0,F);this.verifyCurrent(s)}return}else return;e.preventDefault(),this.keyboardStartedAt===null&&(this.keyboardStartedAt=performance.now()),this.setProgress(t),this.setStatus(this.messages.dragging,"info")}releaseCapture(e){try{this.els.thumb.hasPointerCapture(e)&&this.els.thumb.releasePointerCapture(e)}catch{}}async verifyCurrent(e,t){if(this._state!=="idle"&&this._state!=="dragging"||!this.current)return;const s=this.current,r=this.generation,i=new AbortController;this.activeController?.abort(),this.activeController=i,this.setState("verifying"),this.setStatus(this.messages.verifying,"info");const a={challengeId:s.data.challengeId,progressBps:s.progressBps};e!==void 0&&(a.durationMs=e),t!==void 0&&(a.trail=t);try{const n=await this.client.verify(a,i.signal);if(!this.isCurrent(r,i)||this.current!==s)return;if(!n.success){this.handleRejected(r);return}const o={ticket:n.ticket,expiresInMs:n.expiresInMs,challengeId:s.data.challengeId};this.currentTicket=o,this.ticketExpiresAt=Date.now()+n.expiresInMs,this.setState("success"),this.setStatus(this.messages.successTimed(e??0),"success"),this.updateTtl(),this.successTimer=window.setTimeout(()=>{this.successTimer=null,this.deliverCurrentSuccess()},ye)}catch(n){if(!this.isCurrent(r,i))return;const o=this.normalizeError(n,"NETWORK_ERROR"),g=this.errorText(o,!0);this.setState("error"),this.els.veilText.textContent=g,this.setStatus(g,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onError?.(o))}}handleRejected(e){const t=this.options.autoRefreshOnFailure??!0;this.setState("error"),this.els.veilText.textContent=t?this.messages.retrying:this.messages.rejected,this.setStatus(this.messages.rejected,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onFailure?.()),t&&this.scheduleRefresh(e)}handleExpired(e){this.drag&&(this.releaseCapture(this.drag.pointerId),this.drag=null),this.current=null,this.setState("error"),this.els.veilText.textContent=this.messages.expired,this.setStatus(this.messages.expired,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onFailure?.()),(this.options.autoRefreshOnFailure??!0)&&this.scheduleRefresh(e)}scheduleRefresh(e){this.clearRetryTimer(),this.retryTimer=window.setTimeout(()=>{this.retryTimer=null,!this.isDestroyed&&this.generation===e&&this.refresh().catch(()=>{})},we)}updateTtl(){if(this.isDestroyed)return;if(this._state==="success"){const t=this.ticketExpiresAt-Date.now();if(t>0)this.els.ttl.textContent=this.messages.expiresIn(Math.ceil(t/1e3));else if(this.currentTicket){this.currentTicket=null;const s=new c("TICKET_EXPIRED","The verification ticket expired");this.setState("error"),this.els.veilText.textContent=this.messages.ticketExpired,this.setStatus(this.messages.ticketExpired,"error"),this.els.ttl.textContent="",this.invoke(()=>this.options.onError?.(s))}return}if(!this.current||this._state!=="idle"&&this._state!=="dragging")return;const e=this.current.expiresAt-Date.now();if(e<=0){this.handleExpired(this.generation);return}this.els.ttl.textContent=this.messages.expiresIn(Math.ceil(e/1e3))}errorText(e,t){return e.code==="RATE_LIMITED"?this.messages.rateLimited:t?this.messages.verifyError:this.messages.loadError}normalizeError(e,t){return e instanceof c?e:new c(t,"Unexpected captcha SDK error",{cause:e})}isCurrent(e,t){return!this.isDestroyed&&this.generation===e&&!t.signal.aborted}clearRetryTimer(){this.retryTimer!==null&&(window.clearTimeout(this.retryTimer),this.retryTimer=null)}clearSuccessTimer(){this.successTimer!==null&&(window.clearTimeout(this.successTimer),this.successTimer=null)}deliverPendingSuccess(){this.successTimer!==null&&(this.clearSuccessTimer(),this.deliverCurrentSuccess())}deliverCurrentSuccess(){const e=this.currentTicket;if(e){for(const t of[...this.waiters])this.waiters.delete(t),t.resolve(e);this.invoke(()=>this.options.onSuccess?.(I(e)))}}destroyedError(){return new c("DESTROYED","This captcha instance was destroyed")}invoke(e){try{e()}catch(t){console.error("[SliderCaptcha] callback threw an error",t)}}};function Ee(){let e,t;return{promise:new Promise((r,i)=>{e=r,t=i}),resolve:e,reject:t,abort:new AbortController,settled:!1}}function Ce(e,t,s){return e==="loading"?t?"opening":"preparing":e==="idle"?t?"presenting":s?"opening":"ready":e==="dragging"?"presenting":e==="verifying"?"verifying":e==="success"?"success":e==="error"&&t&&s?"presenting":"error"}var Se=class{constructor(e={}){if(this.listeners=new Set,this._state="preparing",this.coreState="loading",this.visible=!1,this.pending=null,this.destroyed=!1,typeof document>"u")throw new c("INVALID_CONTAINER","SliderCaptcha requires a browser DOM");const t=W(e.locale,e.messages);this.overlay=de({dialogLabel:t.dialogLabel,closeLabel:t.closeLabel}),this.overlay.setCancelHandler(()=>this.cancel());const s={container:this.overlay.mount,autoRefreshOnFailure:!0,onStateChange:r=>{this.coreState=r,this.updateState()},onError:r=>{const i=this.pending;i?this.finishWithError(i,r):this.updateState()}};e.baseUrl!==void 0&&(s.baseUrl=e.baseUrl),e.locale!==void 0&&(s.locale=e.locale),e.messages!==void 0&&(s.messages=e.messages),e.requestInit!==void 0&&(s.requestInit=e.requestInit),e.fetch!==void 0&&(s.fetch=e.fetch),this.runtime=new ke(s)}get state(){return this._state}subscribe(e){return this.listeners.add(e),e(this._state),()=>this.listeners.delete(e)}open(){if(this.destroyed)return Promise.reject(new c("DESTROYED","This captcha controller was destroyed"));if(this.pending)return this.pending.promise;const e=Ee();return this.pending=e,this.visible=!0,this.overlay.show(),this.updateState(),this.runtime.waitForTicket({signal:e.abort.signal}).then(t=>this.finishWithTicket(e,t.ticket)).catch(t=>this.finishWithError(e,t)),this.coreState==="error"&&this.runtime.refresh().catch(()=>{}),e.promise}cancel(){const e=this.pending;if(!e)return;const t=this.coreState;this.settle(e,null),this.visible=!1,this.overlay.hide(),(t==="dragging"||t==="verifying")&&this.runtime.cancel(),this.updateState()}reset(){const e=this.pending;e&&this.settle(e,null),this.visible=!1,this.overlay.hide(),this.coreState="loading",this.emit("preparing"),this.runtime.refresh().catch(()=>{})}destroy(){this.destroyed||(this.destroyed=!0,this.pending&&this.settle(this.pending,null),this.listeners.clear(),this.overlay.setCancelHandler(()=>{}),this.runtime.destroy(),this.overlay.destroy())}settle(e,t){e.settled||(e.settled=!0,this.pending===e&&(this.pending=null),e.abort.abort(),e.resolve(t))}finishWithTicket(e,t){this.pending===e&&(this.visible=!1,this.overlay.hide(),this.settle(e,t),this.runtime.refresh().catch(()=>{}),this.updateState())}finishWithError(e,t){this.pending===e&&(this.visible=!1,this.overlay.hide(),e.settled||(e.settled=!0,this.pending===e&&(this.pending=null),e.abort.abort(),e.reject(t instanceof c?t:new c("NETWORK_ERROR","Unexpected slider captcha error",{cause:t}))),this.updateState())}updateState(){this.emit(Ce(this.coreState,this.visible,this.pending!==null))}emit(e){if(!(this._state===e&&this.listeners.size===0)){this._state=e;for(const t of[...this.listeners])t(e)}}};function Te(e={}){return new Se(e)}function Ae(e={}){return function(){const[s,r]=se("preparing");let i=null;const a=()=>(i||(i=Te(e),i.subscribe(r)),i);return re(()=>{a()}),ie(()=>{i?.destroy(),i=null}),{open:()=>a().open(),cancel:()=>a().cancel(),reset:()=>a().reset(),state:s}}}function Ie(e){const t=G(),s=Y();e.innerHTML=K("SolidJS · Signals","@node-slider-captcha/solid");const r=e.querySelector("[data-open]"),i=e.querySelector("[data-state]");let a=()=>{};return ee(n=>{a=n;const o=Ae(s==="en"?{locale:"en"}:{}),{open:g,state:w}=o();H(()=>{const p=w();i.textContent=p,r.disabled=p!=="ready",r.textContent=p==="ready"?t.ready:p==="preparing"?t.preparing:t.complete}),r.addEventListener("click",async()=>{const p=await g();p&&(O(e,{ok:!0,text:t.ticketObtained,ticket:p}),O(e,await X(p)))})}),()=>{a(),e.innerHTML=""}}export{Ie as mount};
//# sourceMappingURL=solid-D8D3U_xr.js.map
