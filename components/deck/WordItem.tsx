"use client";

import { EditIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import type { Card } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";
import { WordEditor } from "./WordEditor";
import { WordProgress } from "./WordProgress";

const DIRECTIONS = ["forward", "reverse"] as const;

export type WordItemProps = {
  card: Card;
  /** Код мови слів колоди (`lang` для екранних читачів); `undefined` — не ставити */
  lang?: string;
  now: Date;
  editing: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onSave: (term: string, translation: string) => Promise<void>;
  onDelete: () => void;
};

/**
 * Слово в списку — одна розмітка для обох розкладок: на мобільному картка (слово, переклад, по рядку на напрямок,
 * дії в кутку), від 768 px — рядок 12-колонкової сітки «слово · переклад · напрямок 1 · напрямок 2 · дії».
 * Підписи напрямків від 768 px лишаються для екранних читачів (`md:sr-only`), а видимі — у шапці `WordList`.
 */
export function WordItem({ card, lang, now, editing, onEdit, onCancelEdit, onSave, onDelete }: WordItemProps) {
  const t = useT();
  const shell =
    "rounded-base border border-line bg-surface p-4 md:rounded-none md:border-0 md:border-t md:border-line";

  if (editing) {
    return (
      <li className={shell}>
        <WordEditor card={card} onSave={onSave} onCancel={onCancelEdit} />
      </li>
    );
  }

  return (
    <li className={`${shell} flex flex-col gap-2 md:grid md:grid-cols-12 md:items-start md:gap-4`}>
      <div className="flex items-start justify-between gap-2 md:contents">
        <div className="min-w-0 md:contents">
          <p lang={lang} className="break-words font-semibold md:col-span-3">{card.term}</p>
          <p className="break-words text-text-muted md:col-span-3">{card.translation}</p>
        </div>
        <div className="flex shrink-0 gap-1 md:order-last md:col-span-2 md:justify-end">
          <Button variant="quiet" iconOnly icon={<EditIcon />} aria-label={`${t.wordActions.edit}: ${card.term}`} onClick={onEdit} />
          <Button variant="quiet" iconOnly icon={<TrashIcon />} aria-label={`${t.wordActions.delete}: ${card.term}`} onClick={onDelete} />
        </div>
      </div>
      {DIRECTIONS.map((direction) => (
        <div key={direction} className="flex flex-wrap items-center gap-2 md:col-span-2 md:flex-col md:items-start md:gap-1">
          <span className="text-sm text-text-muted md:sr-only">{t.directions[direction]}:</span>
          <WordProgress progress={card.progress[direction]} now={now} />
        </div>
      ))}
    </li>
  );
}