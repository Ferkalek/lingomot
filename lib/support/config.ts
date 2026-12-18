export const SUPPORT_URLS = {
  koFi: "https://ko-fi.com/antek64195",
  monobank: "https://send.monobank.ua/jar/63pcbKoYv8",
} as const;

export type SupportMethod = keyof typeof SUPPORT_URLS;

export function supportMethods(locale: string): SupportMethod[] {
  const methods: SupportMethod[] = locale === "uk" ? ["koFi", "monobank"] : ["koFi"];
  return methods.filter((method) => Boolean(SUPPORT_URLS[method]));
}
