"use client";

import { AddIcon, FolderOffIcon } from "@/components/icons";
import { DeckList } from "@/components/deck/DeckList";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { HomePrompts } from "@/components/support/SupportPrompt";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useT } from "@/lib/i18n/react";
import { useDecks } from "@/lib/storage/hooks";

/** Колоди (головна): завантаження → порожній стан із 3 кроками → список. Помилку читання ловить `app/error.tsx`. */
export default function DecksPage() {
  const t = useT();
  const decks = useDecks();
  const hasDecks = decks !== undefined && decks.length > 0;

  return (
    <Container>
      <PageHeader
        title={t.nav.decks}
        actions={
          hasDecks ? (
            <Button href="/import" variant="secondary" icon={<AddIcon />}>
              {t.decks.newDeck}
            </Button>
          ) : undefined
        }
      />
      {decks !== undefined ? <HomePrompts /> : null}
      {decks === undefined ? (
        <LoadingState />
      ) : hasDecks ? (
        <DeckList decks={decks} />
      ) : (
        <Card>
          <EmptyState
            icon={<FolderOffIcon className="size-8" />}
            title={t.decks.empty.title}
            description={t.decks.empty.description}
            action={<Button href="/import">{t.decks.empty.action}</Button>}
          />
          <ol className="mx-auto mt-4 flex max-w-study list-decimal flex-col gap-2 border-t border-line pl-6 pt-6 text-text-muted">
            {t.decks.empty.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Card>
      )}
    </Container>
  );
}
