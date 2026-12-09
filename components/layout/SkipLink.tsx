"use client";

import { useT } from "@/lib/i18n/react";

/** Перше, що фокусується з клавіатури: перехід повз шапку й навігацію до `<main id="main">` (WCAG 2.4.1). Видно лише у фокусі. */
export function SkipLink() {
  const t = useT();
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded-pill focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-on-primary"
    >
      {t.common.skipToContent}
    </a>
  );
}