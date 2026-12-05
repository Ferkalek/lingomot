"use client";

import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { AVAILABLE_LOCALES, isAvailableLocale, LOCALE_NAMES } from "@/lib/i18n/locale";
import { setLocale, useLocale, useT } from "@/lib/i18n/react";

/** Мова інтерфейсу (ADR-021): зараз лише українська; en/pl додаються в M7 і з'являться тут самі. */
export function LanguageSection() {
  const t = useT();
  const locale = useLocale();
  return (
    <Card>
      <h2 className="mb-4 text-h2">{t.settings.language.title}</h2>
      <Select
        label={t.settings.language.label}
        value={locale}
        onChange={(event) => {
          if (isAvailableLocale(event.target.value)) setLocale(event.target.value);
        }}
      >
        {AVAILABLE_LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_NAMES[code]}
          </option>
        ))}
      </Select>
    </Card>
  );
}