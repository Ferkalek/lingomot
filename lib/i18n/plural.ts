import type { Locale } from "./locale";

/** Шаблони форм; `{n}` підставляється числом. `other` обов'язкова: дроби й запасний варіант. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export function plural(locale: Locale, n: number, forms: PluralForms): string {
  const category = new Intl.PluralRules(locale).select(n);
  const template = forms[category] ?? forms.other;
  return template.replace("{n}", new Intl.NumberFormat(locale).format(n));
}
