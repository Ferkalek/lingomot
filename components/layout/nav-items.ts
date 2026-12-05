import type { ComponentType } from "react";
import { AddIcon, DecksIcon, ImportIcon, StudyIcon, type IconProps } from "@/components/icons";
import { t } from "@/lib/i18n";

export type NavItem = {
  id: string;
  href: string;
  label: string;
  icon: ComponentType<IconProps>;
  isActive: (pathname: string) => boolean;
};

const within = (base: string) => (pathname: string) => pathname === base || pathname.startsWith(`${base}/`);

/** Фіксований порядок: Колоди · Тренажер · Додати · Імпорт. Сторінка колоди (/deck) належить вкладці «Колоди». */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: "decks", href: "/", label: t.nav.decks, icon: DecksIcon, isActive: (p) => p === "/" || within("/deck")(p) },
  { id: "study", href: "/study", label: t.nav.study, icon: StudyIcon, isActive: within("/study") },
  { id: "add", href: "/add", label: t.nav.add, icon: AddIcon, isActive: within("/add") },
  { id: "import", href: "/import", label: t.nav.import, icon: ImportIcon, isActive: within("/import") },
];
