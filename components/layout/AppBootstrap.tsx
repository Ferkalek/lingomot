"use client";

import { useEffect } from "react";
import { startInstallCapture } from "@/lib/pwa/install";
import { applyLocale } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/react";
import { ensurePersistentStorage } from "@/lib/storage";

/** Одноразова ініціалізація клієнта: `lang` на <html> за активною мовою + запит постійного сховища + перехоплення `beforeinstallprompt`. Нічого не рендерить. */
export function AppBootstrap() {
  const locale = useLocale();

  useEffect(() => {
    applyLocale(locale);
  }, [locale]);

  useEffect(() => {
    void ensurePersistentStorage();
    startInstallCapture();
  }, []);

  return null;
}