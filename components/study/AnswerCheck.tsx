"use client";

import { Notice } from "@/components/ui/Notice";
import type { AnswerCheck as AnswerResult } from "@/lib/domain/answer";
import type { Direction } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";

type AnswerCheckProps = {
  /** Результат `checkAnswer`: `empty` — поле було порожнім, порівняння не показується (ADR-017) */
  result: AnswerResult;
  /** Те, що ввів користувач (для рядка «Твоя відповідь») */
  input: string;
  /** Правильна відповідь (`expectedAnswer`) */
  expected: string;
  direction: Direction;
  /** Код мови слів колоди: у reverse і введена, і правильна відповідь — іноземні (`lang`) */
  lang?: string;
};

/** Результат порівняння відповіді + блок правильної відповіді. Оцінку не виставляє. */
export function AnswerCheck({ result, input, expected, direction, lang }: AnswerCheckProps) {
  const foreignLang = direction === "reverse" ? lang : undefined;
  const t = useT();
  return (
    <div className="flex flex-col gap-4">
      {result === "empty" ? null : (
        <div className="flex flex-col gap-2">
          <Notice
            variant={result === "match" ? "success" : "error"}
            role="status"
            title={result === "match" ? t.study.result.match : t.study.result.none}
          />
          <p lang={foreignLang} className="break-words text-sm text-text-muted">
            {t.study.yourAnswer.replace("{answer}", input.trim())}
          </p>
        </div>
      )}
      <div>
        <p className="text-sm font-semibold text-text-muted">{t.study.answerLabel[direction]}</p>
        <p lang={foreignLang} className="mt-1 break-words text-h2">
          {expected}
        </p>
      </div>
    </div>
  );
}