export const WIDGET_STYLES = `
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
`;
