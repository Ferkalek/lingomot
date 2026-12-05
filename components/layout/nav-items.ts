import type { ComponentType } from "react";
import { AddIcon, DecksIcon, ImportIcon, StudyIcon, type IconProps } from "@/components/icons";

export type NavItem = {
  id: string;
  href: string;
  /** Ключ у `t.nav`; текст беруть клієнтські компоненти через `useT()` */
  labelKey: "decks" | "study" | "add" | "import";
  icon: ComponentType<IconProps>;
  isActive: (pathname: string) => boolean;
};

const within = (base: string) => (pathname: string) => pathname === base || pathname.startsWith(`${base}/`);

/** Фіксований порядок: Колоди · Тренажер · Додати · Імпорт. Сторінка колоди (/deck) належить вкладці «Колоди». */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: "decks", href: "/", labelKey: "decks", icon: DecksIcon, isActive: (p) => p === "/" || within("/deck")(p) },
  { id: "study", href: "/study", labelKey: "study", icon: StudyIcon, isActive: within("/study") },
  { id: "add", href: "/add", labelKey: "add", icon: AddIcon, isActive: within("/add") },
  { id: "import", href: "/import", labelKey: "import", icon: ImportIcon, isActive: within("/import") },
];