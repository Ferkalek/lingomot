import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppBootstrap } from "@/components/layout/AppBootstrap";
import { AppShell } from "@/components/layout/AppShell";
import { activeLocale, t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.appName };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={activeLocale}>
      <body>
        <AppBootstrap />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}