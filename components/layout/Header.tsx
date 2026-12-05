"use client";

import Link from "next/link";
import { SettingsIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { useT } from "@/lib/i18n/react";
import { Container } from "./Container";
import { NavTabs } from "./NavTabs";
import { OfflineBadge } from "./OfflineBadge";

export function Header() {
  const t = useT();
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface pt-safe">
      <Container className="flex h-bar items-center gap-4">
        <Link href="/" className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-8 items-center justify-center rounded-sm bg-primary text-body font-bold text-on-primary"
          >
            {t.appName.charAt(0)}
          </span>
          <span className="text-h2 font-bold">{t.appName}</span>
        </Link>
        <nav aria-label={t.nav.ariaLabel} className="ml-4 hidden md:block">
          <NavTabs />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <OfflineBadge />
          <Button href="/settings" variant="quiet" iconOnly icon={<SettingsIcon />} aria-label={t.header.settings} />
        </div>
      </Container>
    </header>
  );
}