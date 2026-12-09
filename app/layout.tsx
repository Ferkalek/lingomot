import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SerwistProvider } from "@serwist/turbopack/react";
import "./globals.css";
import { AppBootstrap } from "@/components/layout/AppBootstrap";
import { AppShell } from "@/components/layout/AppShell";
import { activeLocale, t } from "@/lib/i18n";

export const metadata: Metadata = {
  // Заголовок вкладки й оголошення переходу екранним читачем: «Тренажер · Lingomot» (шаблон) або «Lingomot» (головна)
  title: { default: t.appName, template: `%s · ${t.appName}` },
  description: t.appDescription,
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: t.appName, statusBarStyle: "default" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6faf6", // check-tokens-ignore: колір PWA-метаданих = `--color-canvas`
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={activeLocale}>
      <body>
        {/* reloadOnOnline/cacheOnNavigation вимкнено: перезавантаження при появі мережі зруйнувало б сесію тренажера, а оболонка вже в precache */}
        <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV !== "production"} reloadOnOnline={false} cacheOnNavigation={false}>
          <AppBootstrap />
          <AppShell>{children}</AppShell>
        </SerwistProvider>
      </body>
    </html>
  );
}