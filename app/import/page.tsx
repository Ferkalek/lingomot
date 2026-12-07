"use client";

import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { NewDeckForm } from "@/components/import/NewDeckForm";
import { useT } from "@/lib/i18n/react";

/** Єдина точка входу створення колоди: Google Таблиця / текст / порожня (ADR-025, ADR-030). */
export default function ImportPage() {
  const t = useT();
  return (
    <Container>
      <PageHeader title={t.importPage.title} />
      <NewDeckForm />
    </Container>
  );
}