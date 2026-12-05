"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FolderOffIcon } from "@/components/icons";
import { AddWordForm } from "@/components/add/AddWordForm";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useLocale, useT } from "@/lib/i18n/react";
import { useDecks } from "@/lib/storage/hooks";

/** Додати слово (`?deck=<id>` передвибирає колоду): завантаження → «спершу створіть колоду» → форма. Помилку читання ловить `app/error.tsx`. */
function AddPageContent() {
  const t = useT();
  const initialDeckId = useSearchParams()?.get("deck") ?? undefined;
  const locale = useLocale();
  const decks = useDecks();
  const sorted = decks ? [...decks].sort((a, b) => a.title.localeCompare(b.title, locale)) : undefined;

  return (
    <Container>
      <PageHeader title={t.addPage.title} />
      {sorted === undefined ? (
        <LoadingState />
      ) : sorted.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FolderOffIcon className="size-8" />}
            title={t.addPage.noDecks.title}
            description={t.addPage.noDecks.description}
            action={<Button href="/import">{t.decks.empty.action}</Button>}
          />
        </Card>
      ) : (
        <AddWordForm decks={sorted} initialDeckId={initialDeckId} />
      )}
    </Container>
  );
}

export default function AddPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <AddPageContent />
    </Suspense>
  );
}