"use client";

import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { BackupSection } from "@/components/settings/BackupSection";
import { LanguageSection } from "@/components/settings/LanguageSection";
import { SupportSection } from "@/components/settings/SupportSection";
import { useT } from "@/lib/i18n/react";

/** Налаштування (іконка в шапці): мова інтерфейсу й резервна копія. */
export default function SettingsPage() {
  const t = useT();
  return (
    <Container>
      <PageHeader title={t.settings.title} />
      <div className="flex flex-col gap-6">
        <LanguageSection />
        <SupportSection />
        <BackupSection />
      </div>
    </Container>
  );
}
