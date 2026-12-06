"use client";

import { useState } from "react";
import { AnswerCheck } from "@/components/study/AnswerCheck";
import { FlashCard } from "@/components/study/FlashCard";
import { RatingButtons } from "@/components/study/RatingButtons";
import { StudySetup } from "@/components/study/StudySetup";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { Card, Deck, Direction } from "@/lib/domain/types";
import { t } from "@/lib/i18n";

/** Інтерактивні приклади тренажера для /design (потрібен стан, тож клієнтський файл). */

const demoCard = { term: "to run", translation: "бігти" };

export function FlashCardDemo() {
  const [direction, setDirection] = useState<Direction>("forward");
  const [value, setValue] = useState("");
  const [revealed, setRevealed] = useState(false);

  const reset = () => {
    setValue("");
    setRevealed(false);
  };

  return (
    <div className="mx-auto flex max-w-study flex-col gap-4">
      <SegmentedControl
        label={t.nav.study}
        value={direction}
        onChange={(next) => {
          setDirection(next);
          reset();
        }}
        options={[
          { value: "forward", label: t.directions.forward },
          { value: "reverse", label: t.directions.reverse },
        ]}
      />
      <FlashCard
        card={demoCard}
        direction={direction}
        value={value}
        onValueChange={setValue}
        revealed={revealed}
        onCheck={() => setRevealed(true)}
      />
      <RatingButtons disabled={!revealed} onRate={reset} />
    </div>
  );
}

export function AnswerCheckDemo() {
  return (
    <div className="mx-auto grid max-w-study gap-6">
      <AnswerCheck result="match" input="Бігти." expected={demoCard.translation} direction="forward" />
      <AnswerCheck result="none" input="ходити" expected={demoCard.translation} direction="forward" />
      <AnswerCheck result="empty" input="" expected={demoCard.term} direction="reverse" />
    </div>
  );
}

export function RatingButtonsDisabledDemo() {
  return (
    <div className="mx-auto max-w-study">
      <RatingButtons disabled onRate={() => undefined} />
    </div>
  );
}

const nowIso = new Date().toISOString();
const demoDecks: Deck[] = [
  { id: "d1", title: "IT & Tech", language: "англійська", createdAt: nowIso, updatedAt: nowIso },
  { id: "d2", title: "Подорожі", createdAt: nowIso, updatedAt: nowIso },
];

function demoWord(id: string, term: string, translation: string, shownAt: string | null, level: 1 | 3): Card {
  const progress = { level, lastShownAt: shownAt };
  return { id, deckId: "d1", term, translation, progress: { forward: progress, reverse: progress }, createdAt: nowIso, updatedAt: nowIso };
}

const dueCards = [demoWord("w1", "to run", "бігти", null, 1), demoWord("w2", "to read", "читати", null, 1)];
const doneCards = [demoWord("w3", "to write", "писати", nowIso, 3)];

type SetupVariant = "due" | "done" | "empty" | "loading";
const variantCards: Record<SetupVariant, Card[] | undefined> = { due: dueCards, done: doneCards, empty: [], loading: undefined };

/** Один стан екрана старту; вибір колоди й напрямку живе тут, у пам'яті. */
export function StudySetupDemo({ variant }: { variant: SetupVariant }) {
  const [deckId, setDeckId] = useState("d1");
  const [direction, setDirection] = useState<Direction>("forward");
  return (
    <div className="mx-auto max-w-study">
      <StudySetup
        decks={demoDecks}
        deckId={deckId}
        onDeckChange={setDeckId}
        direction={direction}
        onDirectionChange={setDirection}
        cards={variantCards[variant]}
        onStart={() => undefined}
      />
    </div>
  );
}