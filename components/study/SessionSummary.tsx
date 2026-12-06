"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LevelChip } from "@/components/ui/LevelChip";
import { Notice } from "@/components/ui/Notice";
import type { Level } from "@/lib/domain/types";
import { plural } from "@/lib/i18n/plural";
import { useLocale, useT } from "@/lib/i18n/react";

const LEVELS: readonly Level[] = [1, 2, 3];

type SessionSummaryProps = {
  /** Скільки слів пройдено за сесію */
  total: number;
  /** Остання оцінка кожного слова за сесію: скільки слів на кожному рівні */
  counts: Record<Level, number>;
  /** «Змінити напрямок» — повернення на екран старту */
  onChangeDirection: () => void;
};

/** Підсумок сесії: скільки пройдено, розподіл останніх оцінок, «До колод» і «Змінити напрямок». Рівні без слів не показуються. */
export function SessionSummary({ total, counts, onChangeDirection }: SessionSummaryProps) {
  const t = useT();
  const locale = useLocale();
  const shown = LEVELS.filter((level) => counts[level] > 0);

  return (
    <Card className="flex flex-col gap-4">
      <Notice variant="success" title={t.study.sessionDone} />
      <p className="text-h2">{t.study.summary.done.replace("{words}", plural(locale, total, t.words))}</p>
      {shown.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {shown.map((level) => (
            <LevelChip key={level} level={level} count={counts[level]} />
          ))}
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <Button href="/" fullWidth>
          {t.study.summary.toDecks}
        </Button>
        <Button variant="secondary" onClick={onChangeDirection} fullWidth>
          {t.study.summary.changeDirection}
        </Button>
      </div>
    </Card>
  );
}