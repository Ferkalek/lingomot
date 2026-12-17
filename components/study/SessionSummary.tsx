"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { GradeChip } from "@/components/ui/GradeChip";
import { Notice } from "@/components/ui/Notice";
import type { Grade } from "@/lib/domain/types";
import { plural } from "@/lib/i18n/plural";
import { useLocale, useT } from "@/lib/i18n/react";

const GRADES: readonly Grade[] = [1, 2, 3, 4];

type SessionSummaryProps = {
  /** Скільки слів пройдено за сесію */
  total: number;
  /** Остання оцінка кожного слова за сесію: скільки слів отримали кожну оцінку */
  counts: Record<Grade, number>;
  /** «Змінити напрямок» — повернення на екран старту */
  onChangeDirection: () => void;
};

/** Підсумок сесії: скільки пройдено, розподіл останніх оцінок, «До колод» і «Змінити напрямок». Оцінки без слів не показуються. */
export function SessionSummary({ total, counts, onChangeDirection }: SessionSummaryProps) {
  const t = useT();
  const locale = useLocale();
  const shown = GRADES.filter((grade) => counts[grade] > 0);

  return (
    <Card className="flex flex-col gap-4">
      <Notice variant="success" title={t.study.sessionDone} />
      <p className="text-h2">{t.study.summary.done.replace("{words}", plural(locale, total, t.words))}</p>
      {shown.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {shown.map((grade) => (
            <GradeChip key={grade} grade={grade} count={counts[grade]} />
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