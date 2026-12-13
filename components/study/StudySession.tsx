"use client";

import { langAttribute } from "@/lib/domain/languages";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { FlashCard } from "@/components/study/FlashCard";
import { RatingButtons } from "@/components/study/RatingButtons";
import { SessionSummary } from "@/components/study/SessionSummary";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { buildSession, currentCard, isFinished, rateCurrent } from "@/lib/domain/queue";
import type { Card, Direction, Grade, Level } from "@/lib/domain/types";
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
  /** Остання оцінка кожного слова за сесію (id → рівень чіпа): з неї будується підсумок (вигляд для чотирьох оцінок — M8, крок 4) */
  const [lastLevels, setLastLevels] = useState<Readonly<Record<string, Level>>>({});
  const savingRef = useRef(false);
  const ratingsRef = useRef<HTMLDivElement>(null);

  // Після «Перевірити» поле зникає — фокус на першу кнопку оцінки, щоб клавіатурний потік не обривався
  useEffect(() => {
    if (revealed) ratingsRef.current?.querySelector("button")?.focus();
  }, [revealed]);

  const card = currentCard(session);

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
      setLastLevels((previous) => ({ ...previous, [rated.id]: Math.min(grade, 3) as Level }));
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
    const counts: Record<Level, number> = { 1: 0, 2: 0, 3: 0 };
    for (const level of Object.values(lastLevels)) counts[level] += 1;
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
          <RatingButtons disabled={!revealed || saving} onRate={handleRate} />
        </div>
      </div>
    </>
  );
}