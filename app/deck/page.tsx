"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AddIcon, EditIcon, FolderOffIcon, TrashIcon } from "@/components/icons";
import { DeckEditor } from "@/components/deck/DeckEditor";
import { WordList } from "@/components/deck/WordList";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Notice } from "@/components/ui/Notice";
import { languageName } from "@/lib/domain/languages";
import { plural } from "@/lib/i18n/plural";
import { useLocale, useT } from "@/lib/i18n/react";
import { describeError, getRepository } from "@/lib/storage";
import { useCards, useDecks } from "@/lib/storage/hooks";

/** Колода (`?id=<id>`, ADR-012): слова з рівнем і датою для обох напрямків, редагування й видалення слів; перейменування, мова й видалення колоди. */
function DeckPageContent() {
  const t = useT();
  const locale = useLocale();
  const id = useSearchParams()?.get("id") ?? undefined;
  const decks = useDecks();
  const cards = useCards(id);
  const router = useRouter();
  const [now] = useState(() => new Date());
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(undefined);

  if (decks === undefined || deleted) {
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

  const deckId = deck.id;

  async function deleteDeck() {
    setConfirmDelete(false);
    setDeleteError(undefined);
    try {
      await getRepository().deleteDeck(deckId);
      setDeleted(true); // не показуємо «Колоду не знайдено» під час переходу
      router.push("/");
    } catch (error) {
      setDeleteError(error);
    }
  }

  const addHref = `/add?deck=${encodeURIComponent(deck.id)}`;
  const description = [deck.language ? languageName(deck.language, locale) : undefined, cards ? plural(locale, cards.length, t.words) : undefined].filter(Boolean).join(" · ");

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
            <Button href={addHref} variant="secondary" size="sm" icon={<AddIcon className="size-4" />}>
              {t.deckPage.addWord}
            </Button>
            <Button variant="quiet" iconOnly icon={<EditIcon />} aria-label={t.deckPage.editDeck} onClick={() => setEditing(true)} />
            <Button variant="quiet" iconOnly icon={<TrashIcon />} aria-label={t.deckPage.deleteDeck} onClick={() => setConfirmDelete(true)} />
          </>
        }
      />
      {editing ? (
        <DeckEditor
          deck={deck}
          onSave={async (title, language) => {
            await getRepository().updateDeck(deck.id, { title, language });
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : null}
      {deleteError !== undefined ? (
        <div className="mb-4">
          <Notice variant="error" title={describeError(deleteError, t)} />
        </div>
      ) : null}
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
          language={deck.language}
          cards={cards}
          now={now}
          onSave={async (card, term, translation) => {
            await getRepository().updateCard(card.id, { term, translation });
          }}
          onDelete={(card) => getRepository().deleteCard(card.id)}
        />
      )}
      <Dialog
        open={confirmDelete}
        title={t.deckPage.delete.title.replace("{title}", deck.title)}
        confirmLabel={t.deckPage.deleteDeck}
        onConfirm={deleteDeck}
        onCancel={() => setConfirmDelete(false)}
      >
        {cards && cards.length > 0
          ? t.deckPage.delete.withWords.replace("{words}", plural(locale, cards.length, t.words))
          : t.deckPage.delete.empty}{" "}
        {t.deckPage.delete.note}
      </Dialog>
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