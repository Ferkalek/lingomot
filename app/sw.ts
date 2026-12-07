/// <reference lib="esnext" />
/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";
import { NetworkOnly, Serwist } from "serwist";

// Service worker Lingomot (ADR-006): precache оболонки (сторінки, чанки, іконки), офлайн після першого завантаження.
// Дані (колоди, слова) лежать в IndexedDB і сюди не потрапляють.

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/** `/api/*` — завжди мережа (імпорт з таблиці): закешована відповідь тут була б помилкою. */
const apiNetworkOnly: RuntimeCaching = {
  matcher: ({ sameOrigin, url: { pathname } }) => sameOrigin && pathname.startsWith("/api/"),
  handler: new NetworkOnly(),
};

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // `/deck?id=…` і `/study?deck=…` — та сама статична оболонка. Службові `_rsc` параметри НЕ ігноруємо,
  // інакше запити даних навігації Next отримували б HTML.
  precacheOptions: { ignoreURLParametersMatching: [/^id$/, /^deck$/] },
  // Нова версія чекає, поки користувач натисне «Оновити» (повідомлення SKIP_WAITING): без перезавантаження посеред тренування
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [apiNetworkOnly, ...defaultCache],
});

serwist.addEventListeners();