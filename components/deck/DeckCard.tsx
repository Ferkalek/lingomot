"use client";

import Link from "next/link";
import { EyeIcon, PlayIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LevelChip } from "@/components/ui/LevelChip";
import { countLevels } from "@/lib/domain/decks";
import type { Card as WordCard, Deck } from "@/lib/domain/types";
import { plural } from "@/lib/i18n/plural";
import { useLocale, useT } from "@/lib/i18n/react";

const DIRECTIONS = ["forward", "reverse"] as const;

type DeckCardProps = {
  deck: Deck;
  /** Слова колоди; `undefined` — ще завантажуються */
  cards: readonly WordCard[] | undefined;
  /** Рівень заголовка: 2 — плоский список, 3 — усередині групи за мовою */
  headingLevel?: 2 | 3;
};

/** Картка колоди: назва, кількість слів, розподіл за рівнями для обох напрямків і «Почати вчити». */
export function DeckCard({ deck, cards, headingLevel = 2 }: DeckCardProps) {
  const t = useT();
  const locale = useLocale();
  const Heading = headingLevel === 3 ? "h3" : "h2";

  return (
    <Card className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex min-w-0 flex-col gap-2 pr-12">
          <Heading className="truncate text-h2">
            <Link href={`/deck?id=${encodeURIComponent(deck.id)}`} className="hover:text-primary">
              {deck.title}
            </Link>
          </Heading>
          {cards ? (
            <p className="text-sm text-text-muted">{cards.length === 0 ? t.decks.noWords : plural(locale, cards.length, t.words)}</p>
          ) : null}
        </div>
        {cards && cards.length > 0 ? (
          <div className="flex flex-col gap-2">
            {DIRECTIONS.map((direction) => {
              const counts = countLevels(cards, direction);
              return (
                <div key={direction} role="group" aria-label={t.directions[direction]} className="flex flex-col gap-1">
                  <span className="text-sm text-text-muted">{t.directions[direction]}</span>
                  <div className="flex flex-wrap gap-1">
                    <LevelChip size="sm" level={1} count={counts[1]} />
                    <LevelChip size="sm" level={2} count={counts[2]} />
                    <LevelChip size="sm" level={3} count={counts[3]} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
      <Button
        href={`/deck?id=${encodeURIComponent(deck.id)}`}
        variant="quiet"
        iconOnly
        icon={<EyeIcon />}
        aria-label={`${t.decks.view}: ${deck.title}`}
        className="absolute right-2 top-2"
      />
      <Button href={`/study?deck=${encodeURIComponent(deck.id)}`} icon={<PlayIcon />} className="w-full sm:w-auto">
        {t.decks.startStudy}
      </Button>
    </Card>
  );
}