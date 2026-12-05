"use client";

import { useSyncExternalStore } from "react";
import { getDictionary, type Dictionary } from "./index";
import { DEFAULT_LOCALE, readLocale, writeLocale, type Locale } from "./locale";

/**
 * Мова інтерфейсу для клієнтських компонентів. Без Context: невеликий зовнішній стор
 * (`useSyncExternalStore`) над `localStorage` (`lf.locale`), тож провайдер не потрібен і тести без обгорток.
 * На сервері й під час гідратації — типова мова, далі клієнт читає збережену.
 */

const listeners = new Set<() => void>();

/** Низькорівнева підписка (для тестів і `useLocale`). Повертає функцію відписки. */
export function subscribeLocale(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // зміна мови в іншій вкладці
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Зберігає мову й оновлює всі підписані компоненти. */
export function setLocale(locale: Locale): void {
  writeLocale(locale);
  listeners.forEach((listener) => listener());
}

const getServerSnapshot = (): Locale => DEFAULT_LOCALE;

export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, () => readLocale(), getServerSnapshot);
}

/** Словник активної мови для клієнтських компонентів. */
export function useT(): Dictionary {
  return getDictionary(useLocale());
}
