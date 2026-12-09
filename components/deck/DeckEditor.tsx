"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { isLanguageCode } from "@/lib/domain/languages";
import type { Deck } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";
import { describeError, RepositoryError } from "@/lib/storage";
import { DeckFields } from "./DeckFields";

type DeckEditorProps = {
  deck: Deck;
  /** Зберігає зміни; при помилці кидає виняток (дублікат назви показується біля поля) */
  onSave: (title: string, language: string) => Promise<void>;
  onCancel: () => void;
};

/** Перейменування колоди й зміна мови на місці: ті самі поля, що й при створенні. */
export function DeckEditor({ deck, onSave, onCancel }: DeckEditorProps) {
  const t = useT();
  const [title, setTitle] = useState(deck.title);
  const [language, setLanguage] = useState(deck.language ?? "");
  const [titleError, setTitleError] = useState<string | undefined>();
  const [languageError, setLanguageError] = useState<string | undefined>();
  const [formError, setFormError] = useState<unknown>(undefined);
  const [pending, setPending] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const titleEmpty = title.trim() === "";
    const languageInvalid = !isLanguageCode(language); // у т.ч. старий довільний текст, який не вдалось зіставити з кодом
    if (titleEmpty || languageInvalid) {
      if (titleEmpty) setTitleError(t.deckForm.titleRequired);
      if (languageInvalid) setLanguageError(t.deckForm.languageRequired);
      if (titleEmpty) titleRef.current?.focus();
      return;
    }
    setPending(true);
    setFormError(undefined);
    try {
      await onSave(title, language); // успіх: батьківський компонент закриває редактор
    } catch (error) {
      if (error instanceof RepositoryError && error.code === "duplicate_title") {
        setTitleError(describeError(error, t));
        titleRef.current?.focus();
      } else setFormError(error);
      setPending(false);
    }
  }

  return (
    <Card className="mb-6">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <DeckFields
          title={title}
          language={language}
          titleError={titleError}
          languageError={languageError}
          titleRef={titleRef}
          onTitleChange={(value) => {
            setTitle(value);
            setTitleError(undefined);
          }}
          onLanguageChange={(value) => {
            setLanguage(value);
            setLanguageError(undefined);
          }}
        />
        {formError !== undefined ? <Notice variant="error" title={describeError(formError, t)} /> : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={pending}>
            {t.deckPage.save}
          </Button>
          <Button variant="quiet" onClick={onCancel}>
            {t.common.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}