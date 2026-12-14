"use client";

import { cx } from "@/lib/cx";
import type { Grade } from "@/lib/domain/types";
import { formatInterval } from "@/lib/i18n/interval";
import { useLocale, useT } from "@/lib/i18n/react";

const GRADES: readonly Grade[] = [1, 2, 3, 4];

const styles: Record<Grade, string> = {
  1: "border-line-strong bg-mint text-text hover:bg-surface",
  2: "border-warn bg-warn-surface text-warn hover:bg-surface",
  3: "border-primary bg-primary-tint text-primary hover:bg-surface",
  4: "border-primary bg-primary text-on-primary hover:bg-primary-hover",
};

type RatingButtonsProps = {
  /** Оцінка 1–4: «Не знаю / Важко / Добре / Легко» (ADR-037) */
  onRate: (grade: Grade) => void;
  /** Прогнозований інтервал кожної оцінки в днях (`previewIntervals`); 0 = «одразу» */
  intervals: Record<Grade, number>;
  /** Поки відповідь не відкрито: aria-disabled, клік ігнорується, елемент лишається фокусованим */
  disabled?: boolean;
};

/** Оцінка знання: чотири кнопки з підписом інтервалу від планувальника. Оцінка — ще й текстом, не лише кольором. */
export function RatingButtons({ onRate, intervals, disabled = false }: RatingButtonsProps) {
  const t = useT();
  const locale = useLocale();
  return (
    <div role="group" aria-label={t.study.rateGroup} className="grid grid-cols-4 gap-2">
      {GRADES.map((grade) => (
        <button
          key={grade}
          type="button"
          aria-disabled={disabled || undefined}
          onClick={() => {
            if (!disabled) onRate(grade);
          }}
          className={cx(
            "flex h-bar flex-col items-center justify-center rounded-base border px-1 text-center transition-colors duration-150 aria-disabled:pointer-events-none aria-disabled:opacity-50",
            styles[grade],
          )}
        >
          <span className="text-sm font-semibold">{t.grades[grade]}</span>
          <span className="text-caption">{formatInterval(intervals[grade], locale, t)}</span>
        </button>
      ))}
    </div>
  );
}
