"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import type { Deck } from "@/lib/domain/types";
import { plural } from "@/lib/i18n/plural";
import { useLocale, useT } from "@/lib/i18n/react";
import { describeError, getRepository } from "@/lib/storage";
import { useCards } from "@/lib/storage/hooks";

type AddWordFormProps = {
  /** Колоди (не порожній список), у порядку показу */
  decks: readonly Deck[];
  /** Передвибрана колода (напр. `/add?deck=…`); якщо такої немає — перша у списку */
  initialDeckId?: string;
  /** Через скільки мс зникає повідомлення про успіх */
  autoCloseMs?: number;
};

/**
 * Швидке додавання слова: колода → слово → переклад → «Зберегти». Після збереження: повідомлення про успіх
 * (з автозакриттям), форма очищується, фокус на полі слова — для масового введення.
 */
export function AddWordForm({ decks, initialDeckId, autoCloseMs = 4000 }: AddWordFormProps) {
  const t = useT();
  const locale = useLocale();
  const [selectedId, setSelectedId] = useState<string | undefined>(initialDeckId);
  const [term, setTerm] = useState("");
  const [translation, setTranslation] = useState("");
  const [termError, setTermError] = useState(false);
  const [translationError, setTranslationError] = useState(false);
  const [formError, setFormError] = useState<unknown>(undefined);
  const [savedToken, setSavedToken] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const termRef = useRef<HTMLInputElement>(null);
  const translationRef = useRef<HTMLInputElement>(null);

  // Обрана колода зникла (видалена) або ще не обрана → перша у списку
  const deckId = decks.some((deck) => deck.id === selectedId) ? selectedId : decks[0]?.id;
  const cards = useCards(deckId);

  useEffect(() => {
    if (savedToken === null) return;
    const timer = setTimeout(() => setSavedToken(null), autoCloseMs);
    return () => clearTimeout(timer);
  }, [savedToken, autoCloseMs]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || deckId === undefined) return;
    const cleanTerm = term.trim();
    const cleanTranslation = translation.trim();
    setSavedToken(null);
    setFormError(undefined);
    setTermError(cleanTerm === "");
    setTranslationError(cleanTranslation === "");
    if (cleanTerm === "" || cleanTranslation === "") {
      (cleanTerm === "" ? termRef : translationRef).current?.focus();
      return;
    }
    setPending(true);
    try {
      await getRepository().addCard({ deckId, term: cleanTerm, translation: cleanTranslation });
      setTerm("");
      setTranslation("");
      setSavedToken(Date.now());
      termRef.current?.focus();
    } catch (error) {
      setFormError(error);
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Select
            label={t.addPage.deckLabel}
            value={deckId ?? ""}
            hint={cards ? `${t.addPage.inDeck} ${plural(locale, cards.length, t.words)}` : undefined}
            onChange={(event) => setSelectedId(event.target.value)}
            className="md:col-span-2"
          >
            {decks.map((deck) => (
              <option key={deck.id} value={deck.id}>
                {deck.title}
              </option>
            ))}
          </Select>
          <Input
            label={t.addPage.termLabel}
            value={term}
            ref={termRef}
            error={termError ? t.addPage.required : undefined}
            onChange={(event) => {
              setTerm(event.target.value);
              setTermError(false);
            }}
            autoComplete="off"
            autoCapitalize="off"
          />
          <Input
            label={t.addPage.translationLabel}
            value={translation}
            ref={translationRef}
            error={translationError ? t.addPage.required : undefined}
            onChange={(event) => {
              setTranslation(event.target.value);
              setTranslationError(false);
            }}
            autoComplete="off"
          />
        </div>
        {savedToken !== null ? <Notice variant="success" title={t.addPage.saved} onClose={() => setSavedToken(null)} /> : null}
        {formError !== undefined ? <Notice variant="error" title={describeError(formError, t)} /> : null}
        <div>
          <Button type="submit" disabled={pending} fullWidth className="md:w-auto">
            {t.addPage.submit}
          </Button>
        </div>
      </form>
    </Card>
  );
}