"use client";

import type { Grade } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";
import { Badge } from "./Badge";

const tones = { 1: "neutral", 2: "warn", 3: "primary", 4: "primary" } as const;

/** Оцінка повторення текстом і кольором (підсумок сесії). `count` — скільки слів отримали цю оцінку. */
export function GradeChip({ grade, count }: { grade: Grade; count?: number }) {
  const t = useT();
  return (
    <Badge tone={tones[grade]}>
      {t.grades[grade]}
      {count === undefined ? null : ` ${count}`}
    </Badge>
  );
}
