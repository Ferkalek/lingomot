"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AddIcon, FolderOffIcon } from "@/components/icons";
import { WordList } from "./WordList";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "../design/LoadingState";
import { plural } from "@/lib/i18n/plural";
import { useLocale, useT } from "@/lib/i18n/react";
import { getRepository } from "@/lib/storage";
import { useCards, useDecks } from "@/lib/storage/hooks";

/** Колода (`?id=<id>`, ADR-012): слова з рівнем і датою для обох напрямків, редагування й видалення слів. */
function DeckPageContent() {
  const t = useT();
  const locale = useLocale();
  const id = useSearchParams()?.get("id") ?? undefined;
  const decks = useDecks();
  const cards = useCards(id);
  const [now] = useState(() => new Date());

  if (decks === undefined) {
    return (
      <Container>
        <LoadingState />
      </Container>
    );
  }

  const deck = decks.find((candidate) => candidate.id === id);
  if (!deck) {
    return (
      <Container>
        <Card>
          <EmptyState
            icon={<FolderOffIcon className="size-8" />}
            title={t.deckPage.notFound.title}
            description={t.deckPage.notFound.description}
            action={<Button href="/">{t.deckPage.allDecks}</Button>}
          />
        </Card>
      </Container>
    );
  }

  const addHref = `/add?deck=${encodeURIComponent(deck.id)}`;
  const description = [deck.language, cards ? plural(locale, cards.length, t.words) : undefined].filter(Boolean).join(" · ");

  return (
    <Container>
      <PageHeader
        title={deck.title}
        description={description || undefined}
        actions={
          <>
            <Button href="/" variant="quiet">
              {t.deckPage.allDecks}
            </Button>
            <Button href={addHref} variant="secondary" icon={<AddIcon />}>
              {t.deckPage.addWord}
            </Button>
          </>
        }
      />
      {cards === undefined ? (
        <LoadingState />
      ) : cards.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FolderOffIcon className="size-8" />}
            title={t.deckPage.empty.title}
            description={t.deckPage.empty.description}
            action={<Button href={addHref}>{t.deckPage.addWord}</Button>}
          />
        </Card>
      ) : (
        <WordList
          cards={cards}
          now={now}
          onSave={async (card, term, translation) => {
            await getRepository().updateCard(card.id, { term, translation });
          }}
          onDelete={(card) => getRepository().deleteCard(card.id)}
        />
      )}
    </Container>
  );
}

export default function DeckPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <DeckPageContent />
    </Suspense>
  );
}
