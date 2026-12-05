"use client";

import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { NewDeckForm } from "@/components/import/NewDeckForm";
import { useT } from "@/lib/i18n/react";

/** Єдина точка входу створення колоди. У M2 — лише порожня колода (ADR-030); джерела й `EditableRows` — M4. */
export default function ImportPage() {
  const t = useT();
  return (
    <Container>
      <PageHeader title={t.importPage.title} />
      <NewDeckForm />
    </Container>
  );
}