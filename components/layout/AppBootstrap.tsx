"use client";

import { useEffect } from "react";
import { startInstallCapture } from "@/lib/pwa/install";
import { applyLocale, detectBrowserLocale, isAvailableLocale, readSavedLocale, writeLocale } from "@/lib/i18n/locale";
import { setLocale, useLocale } from "@/lib/i18n/react";
import { ensurePersistentStorage } from "@/lib/storage";

/** Одноразова ініціалізація клієнта: `lang` на <html> за активною мовою + запит постійного сховища + перехоплення `beforeinstallprompt`. Нічого не рендерить. */
export function AppBootstrap() {
  const locale = useLocale();

  useEffect(() => {
    applyLocale(locale);
  }, [locale]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("lang");
    const locale = isAvailableLocale(requested)
      ? requested
      : readSavedLocale() ?? detectBrowserLocale(navigator.languages?.length ? navigator.languages : [navigator.language]);
    writeLocale(locale);
    setLocale(locale);
  }, []);

  useEffect(() => {
    void ensurePersistentStorage();
    startInstallCapture();
  }, []);

  return null;
}
