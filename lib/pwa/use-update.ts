"use client";

import { useSerwist } from "@serwist/turbopack/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { reloadPage } from "./reload";

/** Не частіше, ніж раз на 5 хв: перевірка нової версії при поверненні до застосунку. */
export const UPDATE_CHECK_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Нова версія застосунку (ADR-006): service worker з `skipWaiting: false` чекає, поки користувач натисне «Оновити».
 * `available` стає true, коли нова версія завантажена й чекає; `apply()` активує її й перезавантажує сторінку.
 * У dev / без підтримки SW `serwist === null` — оновлень немає.
 */
export function useServiceWorkerUpdate(): { available: boolean; apply: () => void } {
  const { serwist } = useSerwist();
  const [available, setAvailable] = useState(false);
  const lastCheck = useRef(0);

  useEffect(() => {
    if (!serwist) return;
    const onWaiting = () => setAvailable(true);
    serwist.addEventListener("waiting", onWaiting);

    // Встановлений PWA живе днями без «жорсткої» навігації — тож браузер сам нову версію не шукає
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastCheck.current < UPDATE_CHECK_INTERVAL_MS) return;
      lastCheck.current = now;
      serwist.update().catch(() => undefined); // немає мережі — не помилка
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      serwist.removeEventListener("waiting", onWaiting);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [serwist]);

  const apply = useCallback(() => {
    if (!serwist) return;
    serwist.addEventListener("controlling", reloadPage);
    serwist.messageSkipWaiting();
  }, [serwist]);

  return { available, apply };
}