import assert from "node:assert/strict";
import test from "node:test";
import { SliderCaptchaError, createSliderCaptcha } from "../src/index.js";

test("React factory returns a hook without touching the DOM", () => {
  const useSliderCaptcha = createSliderCaptcha({ locale: "zh-CN" });
  assert.equal(typeof useSliderCaptcha, "function");
  assert.equal(useSliderCaptcha.name, "useSliderCaptcha");
  assert.equal(typeof SliderCaptchaError, "function");
});
