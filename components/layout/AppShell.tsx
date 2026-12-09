import type { ReactNode } from "react";
import { UpdatePrompt } from "@/components/pwa/UpdatePrompt";
import { BottomNav } from "./BottomNav";
import { SkipLink } from "./SkipLink";
import { Header } from "./Header";

/** Єдина оболонка: шапка, <main> із відступами, нижня навігація. Підключається один раз у app/layout.tsx. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main" tabIndex={-1} className="pt-4 pb-nav-clear focus:outline-none md:pb-6">
        <UpdatePrompt />
        {children}
      </main>
      <BottomNav />
    </>
  );
}