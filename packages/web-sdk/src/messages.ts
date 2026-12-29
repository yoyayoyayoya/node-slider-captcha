import type { CaptchaLocale, SliderCaptchaMessages } from "./types.js";

const ZH_CN: SliderCaptchaMessages = {
  widgetLabel: "滑块安全验证",
  dialogLabel: "安全验证",
  closeLabel: "关闭验证",
  title: "拖动滑块完成拼图",
  refreshLabel: "换一题",
  loading: "正在生成题目…",
  dragHint: "按住滑块，向右拖动完成拼图",
  dragging: "继续向右拖动，让拼图与缺口重合",
  verifying: "正在对齐并校验…",
  success: "验证通过，可以继续操作",
  successTimed: (durationMs) => `验证通过 · 用时 ${(durationMs / 1000).toFixed(1)} 秒`,
  rejected: "拼图没有覆盖缺口，请重试",
  retrying: "没有对准，正在更换题目…",
  expired: "本题已过期，请换一题",
  loadError: "题目加载失败，请重试",
  verifyError: "校验服务暂时不可用，请重试",
  rateLimited: "操作过于频繁，请稍后再试",
  ticketExpired: "验证票据已过期，请重新验证",
  backgroundAlt: "带有拼图缺口的验证背景",
  pieceAlt: "需要拖动的拼图块",
  sliderLabel: "拖动滑块对齐拼图",
  expiresIn: (seconds) => `${seconds} 秒后失效`,
  dragValue: (percent) => `已拖动 ${percent}%`,
};

const EN: SliderCaptchaMessages = {
  widgetLabel: "Slider security check",
  dialogLabel: "Security verification",
  closeLabel: "Close verification",
  title: "Drag the slider to complete the puzzle",
  refreshLabel: "Get a new challenge",
  loading: "Creating a challenge…",
  dragHint: "Drag the slider to the right to fill the gap",
  dragging: "Keep dragging until the piece covers the gap",
  verifying: "Checking your answer…",
  success: "Verified. You can continue.",
  successTimed: (durationMs) => `Verified in ${(durationMs / 1000).toFixed(1)}s`,
  rejected: "The piece did not cover the gap. Please try again.",
  retrying: "Not aligned. Loading a new challenge…",
  expired: "This challenge expired. Please refresh.",
  loadError: "The challenge could not be loaded. Please retry.",
  verifyError: "The verification service is unavailable. Please retry.",
  rateLimited: "Too many attempts. Please wait and try again.",
  ticketExpired: "The verification ticket expired. Please verify again.",
  backgroundAlt: "Captcha background with a puzzle gap",
  pieceAlt: "Puzzle piece to drag",
  sliderLabel: "Drag to align the puzzle piece",
  expiresIn: (seconds) => `Expires in ${seconds}s`,
  dragValue: (percent) => `Dragged ${percent}%`,
};

export function resolveMessages(
  locale: CaptchaLocale = "zh-CN",
  overrides: Partial<SliderCaptchaMessages> = {},
): SliderCaptchaMessages {
  return { ...(locale === "en" ? EN : ZH_CN), ...overrides };
}
