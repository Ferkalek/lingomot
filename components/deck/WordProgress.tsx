"use client";

import { LevelChip } from "@/components/ui/LevelChip";
import { levelOf } from "@/lib/domain/fsrs";
import type { Progress } from "@/lib/domain/types";
import { formatLastShown } from "@/lib/i18n/last-shown";
import { useLocale, useT } from "@/lib/i18n/react";

/** Рівень (чіп) і «коли показувалось» для одного напрямку слова. */
export function WordProgress({ progress, now }: { progress: Progress; now: Date }) {
  const t = useT();
  const locale = useLocale();
  return (
    <>
      <LevelChip level={levelOf(progress)} />
      <span className="text-sm text-text-muted">{formatLastShown(progress.lastShownAt, now, locale, t)}</span>
    </>
  );
}