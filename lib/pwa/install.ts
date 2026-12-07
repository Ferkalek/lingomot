"use client";

import { useSyncExternalStore } from "react";

/** Подія Chrome/Android: нестандартна, тому типізуємо самі. */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const INSTALL_DISMISSED_KEY = "lf.install";

type InstallMode = "native" | "ios" | null;

interface InstallState {
  deferred: BeforeInstallPromptEvent | null;
  installed: boolean;
  dismissed: boolean;
}

let state: InstallState = { deferred: null, installed: false, dismissed: false };
let started = false;
const listeners = new Set<() => void>();

function set(next: Partial<InstallState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(INSTALL_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

/** Застосунок уже відкрито як встановлений (на головному екрані). */
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const mediaStandalone = typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches;
  return mediaStandalone || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** iPhone/iPad: там немає `beforeinstallprompt`, лише ручне «Поділитися → На екран “Додому”». */
export function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || iPadOs;
}

/**
 * Один раз за життя сторінки (з `AppBootstrap`): ловить `beforeinstallprompt` одразу, а не коли відкрито головну,
 * бо Chrome надсилає подію раз, і перехід між сторінками її не повторює.
 */
export function startInstallCapture(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  set({ dismissed: readDismissed() });
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    set({ deferred: event as BeforeInstallPromptEvent });
  });
  window.addEventListener("appinstalled", () => set({ deferred: null, installed: true }));
}

/** Лише для тестів. */
export function resetInstallStateForTests(): void {
  state = { deferred: null, installed: false, dismissed: false };
  started = false;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const serverState: InstallState = { deferred: null, installed: false, dismissed: false };

/** Що показати: нативну кнопку, підказку для iOS або нічого (вже встановлено / закрито користувачем). */
export function useInstallPrompt(): { mode: InstallMode; install: () => Promise<void>; dismiss: () => void } {
  const current = useSyncExternalStore(subscribe, () => state, () => serverState);

  let mode: InstallMode = null;
  if (!current.installed && !current.dismissed && !isStandalone()) {
    if (current.deferred) mode = "native";
    else if (isIos()) mode = "ios";
  }

  async function install() {
    const event = current.deferred;
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    // Подію можна використати лише раз
    set({ deferred: null, installed: outcome === "accepted" });
  }

  function dismiss() {
    try {
      window.localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
    } catch {
      // сховище недоступне — закриття діє до перезавантаження
    }
    set({ dismissed: true });
  }

  return { mode, install, dismiss };
}