"use client";

import type { Ref } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { isLanguageCode, languageOptions } from "@/lib/domain/languages";
import { useLocale, useT } from "@/lib/i18n/react";

type DeckFieldsProps = {
  title: string;
  /** Код мови зі списку; порожнє значення (або старий довільний текст) показується як «Оберіть мову» */
  language: string;
  titleError?: string;
  languageError?: string;
  onTitleChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
  titleRef?: Ref<HTMLInputElement>;
};

/** Поля колоди «Назва» і «Мова слів» (обов'язкова, зі списку кодів; ADR-034) — спільні для створення й редагування колоди. */
export function DeckFields({ title, language, titleError, languageError, onTitleChange, onLanguageChange, titleRef }: DeckFieldsProps) {
  const t = useT();
  const locale = useLocale();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Input
        label={t.deckForm.titleLabel}
        value={title}
        ref={titleRef}
        error={titleError}
        onChange={(event) => onTitleChange(event.target.value)}
        autoComplete="off"
      />
      <Select
        label={t.deckForm.languageLabel}
        hint={t.deckForm.languageHint}
        value={isLanguageCode(language) ? language : ""}
        error={languageError}
        onChange={(event) => onLanguageChange(event.target.value)}
      >
        <option value="">{t.deckForm.languagePlaceholder}</option>
        {languageOptions(locale).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}