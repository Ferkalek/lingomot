"use client";

import { Textarea } from "@/components/ui/Textarea";
import { useT } from "@/lib/i18n/react";

type TextFormProps = {
  text: string;
  error?: string;
  onTextChange: (value: string) => void;
};

/** Поле джерела «Текст»: один рядок — один запис. Розбір — `parseText`, кнопки — у `NewDeckForm`. */
export function TextForm({ text, error, onTextChange }: TextFormProps) {
  const t = useT();
  return (
    <Textarea
      label={t.importPage.text.label}
      hint={t.importPage.text.hint}
      value={text}
      error={error}
      onChange={(event) => onTextChange(event.target.value)}
      autoComplete="off"
      spellCheck={false}
    />
  );
}