"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";
import { useT } from "@/lib/i18n/react";
import { NAV_ITEMS } from "./nav-items";

/** Вкладки навігації: одна реалізація і для нижньої панелі, і для шапки ≥768 px. */
export function NavTabs({ className }: { className?: string }) {
  const pathname = usePathname();
  const t = useT();

  return (
    <ul className={cx("flex gap-1", className)}>
      {NAV_ITEMS.map(({ id, href, labelKey, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <li key={id} className="flex-1 md:flex-none">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex min-h-12 min-w-bar flex-col items-center justify-center gap-1 rounded-base px-2 text-caption transition-colors duration-150",
                active ? "bg-mint font-semibold text-primary" : "text-text-muted hover:text-text",
              )}
            >
              <Icon className="size-6" />
              <span>{t.nav[labelKey]}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}