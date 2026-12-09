"use client";

import { useMemo, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/Notice";
import { sortWords } from "@/lib/domain/words";
import type { Card } from "@/lib/domain/types";
import { useLocale, useT } from "@/lib/i18n/react";
import { describeError } from "@/lib/storage/error-message";
import { langAttribute } from "@/lib/domain/languages";
import { WordItem } from "./WordItem";

type WordListProps = {
  cards: readonly Card[];
  /** Код мови слів колоди: ставиться як `lang` на слові (WCAG 3.1.2) */
  language?: string;
  /** Момент відліку для «3 дні тому» */
  now: Date;
  /** Зберегти правку слова (кидає виняток при помилці) */
  onSave: (card: Card, term: string, translation: string) => Promise<void>;
  /** Видалити слово (після підтвердження в діалозі) */
  onDelete: (card: Card) => Promise<void>;
};

/** Слова колоди: картки на мобільному, «таблиця» від 768 px (одна розмітка, див. `WordItem`). Редагування на місці, видалення — через `Dialog` (ADR-026). */
export function WordList({ cards, language, now, onSave, onDelete }: WordListProps) {
  const t = useT();
  const locale = useLocale();
  const sorted = useMemo(() => sortWords(cards, locale), [cards, locale]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Card | null>(null);
  const [deleteError, setDeleteError] = useState<unknown>(undefined);

  function itemProps(card: Card) {
    return {
      card,
      now,
      editing: card.id === editingId,
      lang: langAttribute(language),
      onEdit: () => setEditingId(card.id),
      onCancelEdit: () => setEditingId(null),
      onSave: async (term: string, translation: string) => {
        await onSave(card, term, translation);
        setEditingId(null);
      },
      onDelete: () => setDeleting(card),
    };
  }

  async function confirmDelete() {
    const card = deleting;
    if (!card) return;
    setDeleting(null);
    setDeleteError(undefined);
    try {
      await onDelete(card);
    } catch (error) {
      setDeleteError(error);
    }
  }

  return (
    <>
      {deleteError !== undefined ? (
        <div className="mb-4">
          <Notice variant="error" title={describeError(deleteError, t)} />
        </div>
      ) : null}
      <div className="md:overflow-hidden md:rounded-base md:border md:border-line md:bg-surface">
        <div aria-hidden="true" className="hidden grid-cols-12 gap-4 p-4 text-sm font-semibold text-text-muted md:grid">
          <span className="col-span-3">{t.deckPage.columns.term}</span>
          <span className="col-span-3">{t.deckPage.columns.translation}</span>
          <span className="col-span-2">{t.directions.forward}</span>
          <span className="col-span-2">{t.directions.reverse}</span>
        </div>
        <ul className="flex flex-col gap-3 md:gap-0">
          {sorted.map((card) => (
            <WordItem key={card.id} {...itemProps(card)} />
          ))}
        </ul>
      </div>
      <Dialog
        open={deleting !== null}
        title={t.wordActions.deleteTitle}
        confirmLabel={t.wordActions.delete}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      >
        {deleting ? t.wordActions.deleteText.replace("{term}", deleting.term) : null}
      </Dialog>
    </>
  );
}