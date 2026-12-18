"use client";

import { Card } from "@/components/ui/Card";
import { useT } from "@/lib/i18n/react";
import { deferSupportUntil, nextAfterSupport } from "@/lib/support/schedule";
import { SupportLinks } from "@/components/support/SupportLinks";

/** Постійний спосіб підтримати автора з налаштувань. */
export function SupportSection() {
  const t = useT();
  return (
    <Card>
      <h2 className="text-h2">{t.support.settingsTitle}</h2>
      <p className="mt-2 text-text-muted">{t.support.settingsDescription}</p>
      <SupportLinks
        className="mt-4"
        onSupport={() => deferSupportUntil(nextAfterSupport(new Date()))}
      />
    </Card>
  );
}
