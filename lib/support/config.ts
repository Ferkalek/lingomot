export const SUPPORT_URLS = {
  koFi: "https://ko-fi.com/antek64195",
  monobank: "https://send.monobank.ua/jar/63pcbKoYv8",
} as const;

/** Розклад запиту підтримки (ADR-042). */
export const MIN_REVIEW_DAYS = 7; // перший показ: стільки різних локальних днів із повтореннями
export const SNOOZE_DAYS = 14; // «Не зараз»
export const SUPPORTED_DAYS = 90; // клік «Підтримати»

export type SupportMethod = keyof typeof SUPPORT_URLS;

export function supportMethods(locale: string): SupportMethod[] {
  const methods: SupportMethod[] = locale === "uk" ? ["koFi", "monobank"] : ["koFi"];
  return methods.filter((method) => Boolean(SUPPORT_URLS[method]));
}