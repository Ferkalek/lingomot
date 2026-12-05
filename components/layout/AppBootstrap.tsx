"use client";

import { useEffect } from "react";
import { applyLocale } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/react";
import { ensurePersistentStorage } from "@/lib/storage";

/** Одноразова ініціалізація клієнта: `lang` на <html> за активною мовою + запит постійного сховища. Нічого не рендерить. */
export function AppBootstrap() {
  const locale = useLocale();

  useEffect(() => {
    applyLocale(locale);
  }, [locale]);

  useEffect(() => {
    void ensurePersistentStorage();
  }, []);

  return null;
}
