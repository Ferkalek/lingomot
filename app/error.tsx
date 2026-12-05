"use client";

import { useEffect } from "react";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { useT } from "@/lib/i18n/react";

/** Error boundary сегмента: ловить помилки рендеру (зокрема читання з IndexedDB в хуках) усередині AppShell. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container>
      <PageHeader title={t.errors.title} />
      <ErrorFallback error={error} onRetry={reset} />
    </Container>
  );
}
