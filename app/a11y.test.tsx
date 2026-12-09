import "fake-indexeddb/auto";
import axe from "axe-core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/layout/AppShell";
import { getRepository } from "@/lib/storage";

// Автоматична перевірка доступності (axe-core, ADR-033) по сторінках і станах: проти регресій (підписи, aria, ролі, назви кнопок).
// Чого jsdom не вміє й тут не перевіряється: контраст (покриває Lighthouse), фокус-пастка й Esc у діалозі (вручну).

const nav = vi.hoisted(() => ({ pathname: "/", query: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(nav.query),
}));
vi.mock("@serwist/turbopack/react", () => ({ useSerwist: () => ({ serwist: null }) }));

/** `landmark-unique` вимкнено: у jsdom немає CSS, тож обидві навігації (шапка й нижня) «видимі» одночасно; у браузері одна з них `display: none`. */
const RULES = { "color-contrast": { enabled: false }, "landmark-unique": { enabled: false } };

let deckId = "";

async function audit(ui: ReactNode, ready?: () => Promise<unknown> | void) {
  render(<AppShell>{ui}</AppShell>);
  await ready?.();
  const result = await axe.run(document.documentElement, { rules: RULES });
  const report = result.violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.map((n) => n.html.slice(0, 120)).join("\n  ")}`);
  expect(report, report.join("\n")).toEqual([]);
}

beforeAll(async () => {
  // `lang` і `title` виставляє `app/layout.tsx` + metadata: тут його немає
  document.documentElement.lang = "uk";
  document.title = "Lingomot";
  const repo = getRepository();
  const deck = await repo.createDeck({ title: "English", language: "en" });
  deckId = deck.id;
  await repo.addCard({ deckId: deck.id, term: "run", translation: "бігти" });
  await repo.createDeck({ title: "Polski", language: "pl" });
});

afterEach(() => cleanup());

function at(pathname: string, query = "") {
  nav.pathname = pathname;
  nav.query = query;
}

describe("доступність (axe-core)", () => {
  it("/ — колоди з групами за мовою", async () => {
    at("/");
    const Page = (await import("@/app/page")).default;
    await audit(<Page />, () => screen.findByText("English"));
  });

  it("/study — екран старту", async () => {
    at("/study", `deck=${deckId}`);
    const Page = (await import("@/app/study/page")).default;
    await audit(<Page />, () => screen.findByText(/До повторення/));
  });

  it("/study — сесія з перевіркою відповіді", async () => {
    at("/study", `deck=${deckId}`);
    const Page = (await import("@/app/study/page")).default;
    await audit(<Page />, async () => {
      await screen.findByText(/До повторення/);
      fireEvent.click(screen.getByRole("button", { name: "Почати" }));
      fireEvent.change(await screen.findByLabelText(/Спробуй написати/), { target: { value: "бігти" } });
      fireEvent.click(screen.getByRole("button", { name: "Перевірити" }));
      await screen.findByText("Збігається");
    });
  });

  it("/add", async () => {
    at("/add");
    const Page = (await import("@/app/add/page")).default;
    await audit(<Page />, () => screen.findByLabelText("Слово або фраза"));
  });

  it("/import — Google Таблиця, текст із переглядом і помилками рядків", async () => {
    at("/import");
    const Page = (await import("@/app/import/page")).default;
    await audit(<Page />);
    cleanup();
    await audit(<Page />, async () => {
      fireEvent.click(screen.getByRole("radio", { name: "Текст" }));
      fireEvent.change(screen.getByLabelText("Слова"), { target: { value: "a — б\nпросто" } });
      fireEvent.click(screen.getByRole("button", { name: "Розібрати" }));
      await screen.findByText("Розпізнано: 2");
    });
  });

  it("/import — помилки полів назви й мови", async () => {
    at("/import");
    const Page = (await import("@/app/import/page")).default;
    await audit(<Page />, async () => {
      fireEvent.click(screen.getByRole("radio", { name: "Порожня колода" }));
      fireEvent.click(screen.getByRole("button", { name: "Створити колоду" }));
      await screen.findByText("Оберіть мову слів.");
    });
  });

  it("/settings", async () => {
    at("/settings");
    const Page = (await import("@/app/settings/page")).default;
    await audit(<Page />);
  });

  it("/deck — слова, діалог видалення, редагування слова й колоди", async () => {
    at("/deck", `id=${deckId}`);
    const Page = (await import("@/app/deck/page")).default;
    await audit(<Page />, () => screen.findByText("run"));
    cleanup();
    await audit(<Page />, async () => {
      await screen.findByText("run");
      fireEvent.click(screen.getByRole("button", { name: /Редагувати: run/ }));
      await screen.findByLabelText("Слово або фраза");
    });
    cleanup();
    await audit(<Page />, async () => {
      await screen.findByText("run");
      fireEvent.click(screen.getByRole("button", { name: /Редагувати колоду/ }));
      await screen.findByLabelText("Назва колоди");
    });
  });
});