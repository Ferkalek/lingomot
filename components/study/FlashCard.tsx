"use client";

import type { FormEvent, Ref } from "react";
import { AnswerCheck } from "@/components/study/AnswerCheck";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { checkAnswer, expectedAnswer } from "@/lib/domain/answer";
import type { Card as WordCard, Direction } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";

type FlashCardProps = {
  card: Pick<WordCard, "term" | "translation">;
  direction: Direction;
  /** Введена відповідь (керується батьком: сесія скидає її між картками) */
  value: string;
  onValueChange: (value: string) => void;
  /** true після «Перевірити»: показується правильна відповідь і результат порівняння */
  revealed: boolean;
  onCheck: () => void;
  inputRef?: Ref<HTMLInputElement>;
  /** Код мови слів колоди: `lang` для іноземної сторони (слово у forward, відповідь у reverse) */
  lang?: string;
};

/** Картка тренажера: слово → (необов'язкова) відповідь → «Перевірити» → правильна відповідь. Оцінка — окремо (`RatingButtons`). */
export function FlashCard({ card, direction, value, onValueChange, revealed, onCheck, inputRef, lang }: FlashCardProps) {
  const t = useT();
  const prompt = direction === "forward" ? card.term : card.translation;
  const expected = expectedAnswer(card, direction);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!revealed) onCheck();
  };

  return (
    <Card className="flex flex-col gap-6">
      <div>
        <p className="text-sm font-semibold text-text-muted">{t.study.promptLabel[direction]}</p>
        <p lang={direction === "forward" ? lang : undefined} className="mt-2 break-words text-display sm:text-display-lg">
          {prompt}
        </p>
      </div>
      {revealed ? (
        <AnswerCheck result={checkAnswer(value, expected)} input={value} expected={expected} direction={direction} lang={lang} />
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            ref={inputRef}
            label={t.study.inputLabel}
            hint={t.study.inputHint}
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <Button type="submit" fullWidth>
            {t.study.check}
          </Button>
        </form>
      )}
    </Card>
  );
}