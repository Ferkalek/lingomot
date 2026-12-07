import type { ReactNode } from "react";
import { UpdatePrompt } from "@/components/pwa/UpdatePrompt";
import { BottomNav } from "./BottomNav";
import { Header } from "./Header";

/** Єдина оболонка: шапка, <main> із відступами, нижня навігація. Підключається один раз у app/layout.tsx. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="pt-4 pb-nav-clear md:pb-6">
        <UpdatePrompt />
        {children}
      </main>
      <BottomNav />
    </>
  );
}