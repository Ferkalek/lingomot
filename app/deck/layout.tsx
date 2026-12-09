import type { Metadata } from "next";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n";

// Заголовок сторінки (WCAG 2.4.2); сама сторінка — клієнтська, тож metadata живе тут
export const metadata: Metadata = { title: t.deckPage.pageTitle };

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}