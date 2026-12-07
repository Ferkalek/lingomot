import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createSerwistRoute } from "@serwist/turbopack";

/** Сторінки оболонки (статичний HTML), які кешуються при встановленні service worker. `/design` — лише dev. */
export const SHELL_PAGES = ["/", "/study", "/add", "/import", "/deck", "/settings"] as const;

// Ревізія версіонує закешовані сторінки: нова збірка → нові копії. На Vercel — SHA коміту.
const revision =
  process.env.VERCEL_GIT_COMMIT_SHA ??
  (spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout.trim() || randomUUID());

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  additionalPrecacheEntries: SHELL_PAGES.map((url) => ({ url, revision })),
  swSrc: "app/sw.ts",
  useNativeEsbuild: true,
});