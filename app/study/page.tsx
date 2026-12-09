"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FolderOffIcon } from "@/components/icons";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { StudySession } from "@/components/study/StudySession";
import { StudySetup } from "@/components/study/StudySetup";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import type { Direction } from "@/lib/domain/types";
import { useLocale, useT } from "@/lib/i18n/react";
import { getRepository } from "@/lib/storage";
import { readStudyPrefs, writeStudyPrefs } from "@/lib/storage/study-prefs";
import { useCards, useDecks } from "@/lib/storage/hooks";

/**
 * Тренажер. Колода: вибір користувача → `?deck=` → остання (`lf.study`) → перша за назвою; напрямок: вибір → остання → «слово → переклад».
 */
function StudyPageContent() {
  const t = useT();
  const locale = useLocale();
  const paramDeckId = useSearchParams()?.get("deck") ?? undefined;
  const decks = useDecks();
  const [prefs] = useState(() => readStudyPrefs());
  const [chosenDeckId, setChosenDeckId] = useState<string | undefined>();
  const [chosenDirection, setChosenDirection] = useState<Direction | undefined>();
  const [started, setStarted] = useState(false);

  const sorted = decks ? [...decks].sort((a, b) => a.title.localeCompare(b.title, locale)) : undefined;
  const deck =
    sorted?.find((d) => d.id === chosenDeckId) ??
    sorted?.find((d) => d.id === paramDeckId) ??
    sorted?.find((d) => d.id === prefs.deckId) ??
    sorted?.[0];
  const direction = chosenDirection ?? prefs.direction;
  const cards = useCards(deck?.id);

  if (sorted === undefined) {
    return (
      <Container size="study">
        <PageHeader title={t.study.pageTitle} />
        <LoadingState />
      </Container>
    );
  }

  if (deck === undefined) {
    return (
      <Container size="study">
        <PageHeader title={t.study.pageTitle} />
        <Card>
          <EmptyState
            icon={<FolderOffIcon className="size-8" />}
            title={t.study.setup.noDecks.title}
            description={t.study.setup.noDecks.description}
            action={<Button href="/import">{t.decks.empty.action}</Button>}
          />
        </Card>
      </Container>
    );
  }

  if (started) {
    return (
      <Container size="study">
        <StudySession
          title={deck.title}
          cards={cards ?? []}
          direction={direction}
          language={deck.language}
          onRate={async (cardId, level, now) => {
            await getRepository().rateCard(cardId, direction, level, now);
          }}
          onExit={() => setStarted(false)}
        />
      </Container>
    );
  }

  return (
    <Container size="study">
      <PageHeader title={t.study.pageTitle} />
      <StudySetup
        decks={sorted}
        deckId={deck.id}
        onDeckChange={(id) => {
          setChosenDeckId(id);
          writeStudyPrefs({ deckId: id, direction });
        }}
        direction={direction}
        onDirectionChange={(next) => {
          setChosenDirection(next);
          writeStudyPrefs({ deckId: deck.id, direction: next });
        }}
        cards={cards}
        onStart={() => {
          writeStudyPrefs({ deckId: deck.id, direction });
          setStarted(true);
        }}
      />
    </Container>
  );
}

export default function StudyPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <StudyPageContent />
    </Suspense>
  );
}