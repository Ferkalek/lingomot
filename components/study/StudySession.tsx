"use client";

import { langAttribute } from "@/lib/domain/languages";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { FlashCard } from "@/components/study/FlashCard";
import { RatingButtons } from "@/components/study/RatingButtons";
import { SessionSummary } from "@/components/study/SessionSummary";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { previewIntervals } from "@/lib/domain/fsrs";
import { buildSession, currentCard, isFinished, rateCurrent } from "@/lib/domain/queue";
import type { Card, Direction, Grade } from "@/lib/domain/types";
import { useT } from "@/lib/i18n/react";
import { describeError } from "@/lib/storage";

type StudySessionProps = {
  /** Назва колоди (заголовок сторінки) */
  title: string;
  /** Слова колоди на момент старту: сесія береться з них один раз, наступні зміни пропсу її не чіпають */
  cards: readonly Card[];
  direction: Direction;
  /** Код мови слів колоди для `lang` на іноземних словах (WCAG 3.1.2) */
  language?: string;
  /** Зберегти оцінку (`Repository.rateCard`). Сесія просувається лише після успіху, тож вихід посеред сесії нічого не втрачає. */
  onRate: (cardId: string, grade: Grade, now: Date) => Promise<void>;
  onExit: () => void;
};

/** Сесія тренажера: картка → «Перевірити» → оцінка (зберігається одразу) → наступна. Черга й лічильник — `lib/domain/queue`. */
export function StudySession({ title, cards, direction, language, onRate, onExit }: StudySessionProps) {
  const t = useT();
  const [session, setSession] = useState(() => buildSession(cards, direction, new Date()));
  const [value, setValue] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(undefined);
  /** Остання оцінка кожного слова за сесію (id → оцінка): з неї будується підсумок */
  const [lastGrades, setLastGrades] = useState<Readonly<Record<string, Grade>>>({});
  const savingRef = useRef(false);
  const ratingsRef = useRef<HTMLDivElement>(null);

  // Після «Перевірити» поле зникає — фокус на першу кнопку оцінки, щоб клавіатурний потік не обривався
  useEffect(() => {
    if (revealed) ratingsRef.current?.querySelector("button")?.focus();
  }, [revealed]);

  const card = currentCard(session);
  // Підписи кнопок: прогноз планувальника для поточної картки (змінюється разом із карткою)
  const intervals = useMemo(
    () => (card === undefined ? undefined : previewIntervals(card.progress[direction], new Date())),
    [card, direction],
  );

  async function handleRate(grade: Grade) {
    if (!revealed || savingRef.current) return;
    const now = new Date();
    const { session: next, rated } = rateCurrent(session, grade, now);
    if (rated === undefined) return;
    savingRef.current = true;
    setSaving(true);
    setError(undefined);
    try {
      await onRate(rated.id, grade, now);
      setSession(next);
      setLastGrades((previous) => ({ ...previous, [rated.id]: grade }));
      setValue("");
      setRevealed(false);
    } catch (failure) {
      setError(failure);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const header = (
    <PageHeader
      title={title}
      description={t.directions[direction]}
      actions={
        <>
          <Badge tone="primary">
            {session.completed} / {session.total}
          </Badge>
          <Button variant="quiet" onClick={onExit}>
            {t.study.exit}
          </Button>
        </>
      }
    />
  );

  if (card === undefined || isFinished(session)) {
    const counts: Record<Grade, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const grade of Object.values(lastGrades)) counts[grade] += 1;
    return (
      <>
        {header}
        <SessionSummary total={session.total} counts={counts} onChangeDirection={onExit} />
      </>
    );
  }

  return (
    <>
      {header}
      <div className="flex flex-col gap-4">
        <ProgressBar value={session.completed} max={session.total} label={t.study.progressLabel} />
        <FlashCard
          card={card}
          direction={direction}
          lang={langAttribute(language)}
          value={value}
          onValueChange={setValue}
          revealed={revealed}
          onCheck={() => setRevealed(true)}
        />
        {error !== undefined ? <Notice variant="error" title={describeError(error, t)} /> : null}
        <div ref={ratingsRef}>
          {intervals === undefined ? null : <RatingButtons intervals={intervals} disabled={!revealed || saving} onRate={handleRate} />}
        </div>
      </div>
    </>
  );
}