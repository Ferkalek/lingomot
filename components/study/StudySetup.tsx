"use client";

import { AddIcon, PlayIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { isReviewDue } from "@/lib/domain/fsrs";
import type { Card as WordCard, Deck, Direction } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";

const DIRECTIONS: readonly Direction[] = ["forward", "reverse"];

type StudySetupProps = {
  /** Колоди (не порожній список), у порядку показу */
  decks: readonly Deck[];
  deckId: string;
  onDeckChange: (deckId: string) => void;
  direction: Direction;
  onDirectionChange: (direction: Direction) => void;
  /** Слова обраної колоди; `undefined` — ще завантажуються */
  cards: readonly WordCard[] | undefined;
  onStart: () => void;
  /** «Зараз» для підрахунку «до повторення» (за замовчуванням — поточний час) */
  now?: Date;
};

/**
 * Екран старту тренажера: колода, напрямок, «До повторення: N» і «Почати».
 * Керований: вибір і дані тримає сторінка. Порожні стани: колода без слів / «На сьогодні все повторено».
 */
export function StudySetup({ decks, deckId, onDeckChange, direction, onDirectionChange, cards, onStart, now }: StudySetupProps) {
  const t = useT();
  const due = cards ? cards.filter((card) => isReviewDue(card.progress[direction], now ?? new Date())).length : undefined;

  return (
    <Card className="flex flex-col gap-4">
      <Select label={t.study.setup.deckLabel} value={deckId} onChange={(event) => onDeckChange(event.target.value)}>
        {decks.map((deck) => (
          <option key={deck.id} value={deck.id}>
            {deck.title}
          </option>
        ))}
      </Select>
      <SegmentedControl
        label={t.study.setup.directionLabel}
        value={direction}
        onChange={onDirectionChange}
        options={DIRECTIONS.map((value) => ({ value, label: t.directions[value] }))}
      />
      {cards === undefined || due === undefined ? (
        <Button disabled fullWidth icon={<PlayIcon />}>
          {t.study.setup.start}
        </Button>
      ) : cards.length === 0 ? (
        <>
          <Notice variant="info" title={t.study.setup.emptyDeck.title} />
          <Button href={`/add?deck=${encodeURIComponent(deckId)}`} icon={<AddIcon />} fullWidth>
            {t.study.setup.emptyDeck.action}
          </Button>
        </>
      ) : due === 0 ? (
        <Notice variant="info" title={t.study.setup.allDone.title}>
          {t.study.setup.allDone.description}
        </Notice>
      ) : (
        <>
          <p className="text-sm text-text-muted">{t.study.setup.due.replace("{n}", String(due))}</p>
          <Button onClick={onStart} icon={<PlayIcon />} fullWidth>
            {t.study.setup.start}
          </Button>
        </>
      )}
    </Card>
  );
}