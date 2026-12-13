"use client";

import { cx } from "@/lib/cx";
import type { Grade, Level } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";

const LEVELS: readonly Level[] = [1, 2, 3];

const styles: Record<Level, string> = {
  1: "border-line-strong bg-mint text-text",
  2: "border-warn bg-warn-surface text-warn",
  3: "border-primary bg-primary-tint text-primary",
};

type RatingButtonsProps = {
  /** Оцінка 1–3 (до M8, крок 4: кнопки ще за трьома рівнями; «Легко» (4) з'явиться разом з ними) */
  onRate: (grade: Grade) => void;
  /** Поки відповідь не відкрито: aria-disabled, клік ігнорується, елемент лишається фокусованим */
  disabled?: boolean;
};

/** Оцінка знання: «Не знаю / Невпевнено / Добре» з підписом інтервалу (ADR-015). Підпис — текстом, не лише кольором. */
export function RatingButtons({ onRate, disabled = false }: RatingButtonsProps) {
  const t = useT();
  return (
    <div role="group" aria-label={t.study.rateGroup} className="grid grid-cols-3 gap-2">
      {LEVELS.map((level) => (
        <button
          key={level}
          type="button"
          aria-disabled={disabled || undefined}
          onClick={() => {
            if (!disabled) onRate(level satisfies Grade);
          }}
          className={cx(
            "flex h-bar flex-col items-center justify-center rounded-base border px-1 transition-colors duration-150 hover:bg-surface aria-disabled:pointer-events-none aria-disabled:opacity-50",
            styles[level],
          )}
        >
          <span className="text-sm font-semibold">{t.levels[level]}</span>
          <span className="text-caption">{t.intervals[level]}</span>
        </button>
      ))}
    </div>
  );
}