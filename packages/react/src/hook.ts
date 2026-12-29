import { useCallback, useEffect, useRef, useState } from "react";
import {
  SliderCaptcha,
  SliderCaptchaError,
  resolveMessages,
  type CaptchaState as CoreState,
  type SliderCaptchaOptions,
} from "@node-slider-captcha/web-sdk";
import { createCaptchaOverlay, type CaptchaOverlay } from "./overlay.js";
import type {
  CancelSliderCaptcha,
  OpenSliderCaptcha,
  ReactSliderCaptchaConfig,
  ResetSliderCaptcha,
  SliderCaptchaHookResult,
  SliderCaptchaState,
  UseSliderCaptcha,
} from "./types.js";

interface PendingOpen {
  readonly promise: Promise<string | null>;
  readonly resolve: (value: string | null) => void;
  readonly reject: (error: unknown) => void;
  readonly abort: AbortController;
  settled: boolean;
}

function createPendingOpen(): PendingOpen {
  let resolve!: (value: string | null) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<string | null>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject, abort: new AbortController(), settled: false };
}

function normalizeError(error: unknown): SliderCaptchaError {
  if (error instanceof SliderCaptchaError) return error;
  return new SliderCaptchaError("NETWORK_ERROR", "Unexpected slider captcha error", { cause: error });
}

function publicState(
  core: CoreState | null,
  visible: boolean,
  hasPendingOpen: boolean,
): SliderCaptchaState {
  if (!core) return "preparing";
  if (core === "loading") return visible ? "opening" : "preparing";
  if (core === "idle") return visible ? "presenting" : hasPendingOpen ? "opening" : "ready";
  if (core === "dragging") return "presenting";
  if (core === "verifying") return "verifying";
  if (core === "success") return "success";
  if (core === "error") return visible && hasPendingOpen ? "presenting" : "error";
  return "error";
}

export function createSliderCaptcha(config: ReactSliderCaptchaConfig = {}): UseSliderCaptcha {
  return function useSliderCaptcha(): SliderCaptchaHookResult {
    const [state, setState] = useState<SliderCaptchaState>("preparing");
    const runtimeRef = useRef<SliderCaptcha | null>(null);
    const overlayRef = useRef<CaptchaOverlay | null>(null);
    const visibleRef = useRef(false);
    const coreStateRef = useRef<CoreState | null>(null);
    const pendingRef = useRef<PendingOpen | null>(null);
    const mountedRef = useRef(false);

    const refreshPublicState = (): void => {
      if (!mountedRef.current) return;
      setState(publicState(coreStateRef.current, visibleRef.current, pendingRef.current !== null));
    };

    const settlePending = (
      pending: PendingOpen,
      outcome: { type: "resolve"; value: string | null } | { type: "reject"; error: SliderCaptchaError },
    ): void => {
      if (pending.settled) return;
      pending.settled = true;
      if (pendingRef.current === pending) pendingRef.current = null;
      pending.abort.abort();
      if (outcome.type === "resolve") pending.resolve(outcome.value);
      else pending.reject(outcome.error);
    };

    const finishWithError = (pending: PendingOpen, error: unknown): void => {
      if (pendingRef.current !== pending) return;
      visibleRef.current = false;
      overlayRef.current?.hide();
      settlePending(pending, { type: "reject", error: normalizeError(error) });
      refreshPublicState();
    };

    const finishWithTicket = (pending: PendingOpen, ticket: string): void => {
      if (pendingRef.current !== pending) return;
      visibleRef.current = false;
      overlayRef.current?.hide();
      settlePending(pending, { type: "resolve", value: ticket });
      const runtime = runtimeRef.current;
      if (runtime) void runtime.refresh().catch(() => undefined);
      refreshPublicState();
    };

    const waitForRuntime = (runtime: SliderCaptcha, pending: PendingOpen): void => {
      runtime
        .waitForTicket({ signal: pending.abort.signal })
        .then((ticket) => finishWithTicket(pending, ticket.ticket))
        .catch((error: unknown) => finishWithError(pending, error));
    };

    const open = useCallback<OpenSliderCaptcha>(() => {
      if (pendingRef.current) return pendingRef.current.promise;
      const pending = createPendingOpen();
      pendingRef.current = pending;
      visibleRef.current = true;
      overlayRef.current?.show();
      refreshPublicState();

      const runtime = runtimeRef.current;
      if (runtime) {
        waitForRuntime(runtime, pending);
        if (coreStateRef.current === "error") void runtime.refresh().catch(() => undefined);
      }
      return pending.promise;
    }, []);

    const cancel = useCallback<CancelSliderCaptcha>(() => {
      const pending = pendingRef.current;
      if (!pending) return;
      const runtime = runtimeRef.current;
      const coreState = coreStateRef.current;
      if (coreState === "success") return;
      visibleRef.current = false;
      overlayRef.current?.hide();
      settlePending(pending, { type: "resolve", value: null });
      if (runtime && (coreState === "dragging" || coreState === "verifying")) runtime.cancel();
      refreshPublicState();
    }, []);

    const reset = useCallback<ResetSliderCaptcha>(() => {
      const pending = pendingRef.current;
      if (pending) settlePending(pending, { type: "resolve", value: null });
      visibleRef.current = false;
      overlayRef.current?.hide();
      const runtime = runtimeRef.current;
      if (runtime) {
        coreStateRef.current = "loading";
        if (mountedRef.current) setState("preparing");
        void runtime.refresh().catch(() => undefined);
      }
    }, []);

    useEffect(() => {
      mountedRef.current = true;
      const messages = resolveMessages(config.locale, config.messages);
      const overlay = createCaptchaOverlay({
        dialogLabel: messages.dialogLabel,
        closeLabel: messages.closeLabel,
      });
      overlayRef.current = overlay;
      overlay.setCancelHandler(cancel);
      if (visibleRef.current) overlay.show();

      const options: SliderCaptchaOptions = {
        container: overlay.mount,
        autoRefreshOnFailure: true,
        onStateChange(next) {
          coreStateRef.current = next;
          refreshPublicState();
        },
        onError(error) {
          const pending = pendingRef.current;
          if (pending) finishWithError(pending, error);
          else refreshPublicState();
        },
      };
      if (config.baseUrl !== undefined) options.baseUrl = config.baseUrl;
      if (config.locale !== undefined) options.locale = config.locale;
      if (config.messages !== undefined) options.messages = config.messages;
      if (config.requestInit !== undefined) options.requestInit = config.requestInit;
      if (config.fetch !== undefined) options.fetch = config.fetch;

      const runtime = new SliderCaptcha(options);
      runtimeRef.current = runtime;
      const pending = pendingRef.current;
      if (pending) {
        waitForRuntime(runtime, pending);
        if (runtime.state === "error") void runtime.refresh().catch(() => undefined);
      }

      return () => {
        mountedRef.current = false;
        const active = pendingRef.current;
        if (active) settlePending(active, { type: "resolve", value: null });
        overlay.setCancelHandler(() => undefined);
        runtimeRef.current = null;
        overlayRef.current = null;
        coreStateRef.current = null;
        visibleRef.current = false;
        runtime.destroy();
        overlay.destroy();
      };
    }, []);

    return { open, cancel, reset, state };
  };
}
