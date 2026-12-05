"use client";

import { useT } from "@/lib/i18n/react";
import { NavTabs } from "./NavTabs";

/** Нижня навігація на мобільних; на ≥768 px ті самі вкладки показує Header. */
export function BottomNav() {
  const t = useT();
  return (
    <nav aria-label={t.nav.ariaLabel} className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-safe md:hidden">
      <NavTabs className="h-bar px-2 py-2" />
    </nav>
  );
}