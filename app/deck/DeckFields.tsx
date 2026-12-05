"use client";

import type { Ref } from "react";
import { Input } from "@/components/ui/Input";
import { useT } from "@/lib/i18n/react";

export const MAX_LANGUAGE_LENGTH = 40;

type DeckFieldsProps = {
  title: string;
  language: string;
  titleError?: string;
  onTitleChange: (value: string) => void;
  onLanguageChange: (value: string) => void;
  titleRef?: Ref<HTMLInputElement>;
};

/** Поля колоди «Назва» і «Мова слів» (необов'язково) — спільні для створення й редагування колоди. */
export function DeckFields({ title, language, titleError, onTitleChange, onLanguageChange, titleRef }: DeckFieldsProps) {
  const t = useT();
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
      <Input
        label={t.deckForm.languageLabel}
        hint={t.deckForm.languageHint}
        value={language}
        maxLength={MAX_LANGUAGE_LENGTH}
        onChange={(event) => onLanguageChange(event.target.value)}
        autoComplete="off"
      />
    </div>
  );
}