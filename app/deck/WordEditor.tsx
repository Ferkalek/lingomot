"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import type { Card } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";
import { describeError } from "@/lib/storage/error-message";

type WordEditorProps = {
  card: Card;
  /** Зберігає зміни; при помилці має кинути виняток — його текст покаже редактор */
  onSave: (term: string, translation: string) => Promise<void>;
  onCancel: () => void;
};

/** Редагування слова на місці (картка або рядок таблиці): два поля, «Зберегти» і «Скасувати». */
export function WordEditor({ card, onSave, onCancel }: WordEditorProps) {
  const t = useT();
  const [term, setTerm] = useState(card.term);
  const [translation, setTranslation] = useState(card.translation);
  const [termError, setTermError] = useState(false);
  const [translationError, setTranslationError] = useState(false);
  const [error, setError] = useState<unknown>(undefined);
  const [pending, setPending] = useState(false);
  const termRef = useRef<HTMLInputElement>(null);
  const translationRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    termRef.current?.focus();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const cleanTerm = term.trim();
    const cleanTranslation = translation.trim();
    setError(undefined);
    setTermError(cleanTerm === "");
    setTranslationError(cleanTranslation === "");
    if (cleanTerm === "" || cleanTranslation === "") {
      (cleanTerm === "" ? termRef : translationRef).current?.focus();
      return;
    }
    setPending(true);
    try {
      await onSave(cleanTerm, cleanTranslation); // успіх: батьківський компонент закриває редактор
    } catch (caught) {
      setError(caught);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label={t.word.termLabel}
          value={term}
          ref={termRef}
          error={termError ? t.word.required : undefined}
          onChange={(event) => {
            setTerm(event.target.value);
            setTermError(false);
          }}
          autoComplete="off"
          autoCapitalize="off"
        />
        <Input
          label={t.word.translationLabel}
          value={translation}
          ref={translationRef}
          error={translationError ? t.word.required : undefined}
          onChange={(event) => {
            setTranslation(event.target.value);
            setTranslationError(false);
          }}
          autoComplete="off"
        />
      </div>
      {error !== undefined ? <Notice variant="error" title={describeError(error, t)} /> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {t.word.save}
        </Button>
        <Button variant="quiet" onClick={onCancel}>
          {t.common.cancel}
        </Button>
      </div>
    </form>
  );
}