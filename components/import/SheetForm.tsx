"use client";

import { LinkIcon } from "@/components/icons";
import { Input } from "@/components/ui/Input";
import { useT } from "@/lib/i18n/react";

type SheetFormProps = {
  url: string;
  error?: string;
  onUrlChange: (value: string) => void;
};

/** Поле джерела «Google Таблиця»: посилання. Кнопки й запит — у `NewDeckForm`. */
export function SheetForm({ url, error, onUrlChange }: SheetFormProps) {
  const t = useT();
  return (
    <Input
      label={t.importPage.sheet.urlLabel}
      hint={t.importPage.sheet.urlHint}
      icon={<LinkIcon />}
      type="url"
      inputMode="url"
      value={url}
      error={error}
      onChange={(event) => onUrlChange(event.target.value)}
      autoComplete="off"
      spellCheck={false}
    />
  );
}