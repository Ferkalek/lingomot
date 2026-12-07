"use client";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { useT } from "@/lib/i18n/react";
import { useServiceWorkerUpdate } from "@/lib/pwa/use-update";

/** Подання «Доступне оновлення» (кероване пропсами, є на `/design`). */
export function UpdateNotice({ onApply, className }: { onApply: () => void; className?: string }) {
  const t = useT();
  return (
    <Notice variant="info" title={t.pwa.update.title} className={className}>
      <p>{t.pwa.update.text}</p>
      <Button variant="secondary" className="mt-3" onClick={onApply}>
        {t.pwa.update.action}
      </Button>
    </Notice>
  );
}

/** «Доступне оновлення» (ADR-006): з'являється вгорі сторінки, поки нова версія чекає. Оновлення — лише за кнопкою. */
export function UpdatePrompt() {
  const { available, apply } = useServiceWorkerUpdate();
  if (!available) return null;
  return (
    <Container className="mb-4">
      <UpdateNotice onApply={apply} />
    </Container>
  );
}