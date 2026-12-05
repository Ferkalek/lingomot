"use client";

import { useT } from "@/lib/i18n/react";

/** Стан завантаження сторінки або секції (дані ще читаються з IndexedDB). */
export function LoadingState() {
  const t = useT();
  return (
    <p role="status" className="py-8 text-center text-text-muted">
      {t.common.loading}
    </p>
  );
}