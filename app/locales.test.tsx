import "fake-indexeddb/auto";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/layout/AppShell";
import { getDictionary } from "@/lib/i18n";
import { LOCALE_NAMES, LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n/locale";
import { getRepository } from "@/lib/storage";

// Мови інтерфейсу (M7): сторінки й стани не повинні містити жодного українського (кириличного) тексту, коли обрано en/pl —
// це ловить рядки, «зашиті» в компонентах поза словником (AGENTS.md, правило 7). Дані користувача в тесті — латиницею.

const nav = vi.hoisted(() => ({ pathname: "/", query: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(nav.query),
}));
vi.mock("@serwist/turbopack/react", () => ({ useSerwist: () => ({ serwist: null }) }));

const CYRILLIC = /[А-Яа-яІіЇїЄєҐґ]/;
/** Назви мов у перемикачі — завжди їхніми власними мовами (ADR-021), тож «Українська» допустима в будь-якому інтерфейсі */
const ALLOWED = new Set(Object.values(LOCALE_NAMES));
let deckId = "";

function at(pathname: string, query = "") {
  nav.pathname = pathname;
  nav.query = query;
}

/** Видимий текст + доступні назви (aria-label, title, placeholder, alt, значення), у яких не має бути кирилиці. */
function cyrillicLeaks(): string[] {
  const leaks: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = (node.textContent ?? "").trim();
    if (CYRILLIC.test(text) && !ALLOWED.has(text)) leaks.push(`text: ${text}`);
  }
  document.querySelectorAll("[aria-label],[title],[placeholder],[alt]").forEach((el) => {
    for (const attr of ["aria-label", "title", "placeholder", "alt"]) {
      const value = el.getAttribute(attr);
      if (value && CYRILLIC.test(value)) leaks.push(`${attr}: ${value}`);
    }
  });
  return leaks;
}

async function check(ui: ReactNode, ready?: () => Promise<unknown> | void) {
  render(<AppShell>{ui}</AppShell>);
  await ready?.();
  expect(cyrillicLeaks()).toEqual([]);
  cleanup();
}

beforeAll(async () => {
  const repo = getRepository();
  const deck = await repo.createDeck({ title: "English", language: "en" });
  deckId = deck.id;
  await repo.addCard({ deckId: deck.id, term: "run", translation: "to jog" });
  await repo.createDeck({ title: "Polski", language: "pl" });
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function useLocaleForTest(locale: Locale) {
  window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
}

describe.each(["en", "pl"] as const)("інтерфейс: %s", (locale) => {
  const dict = () => getDictionary(locale);

  it("головна: список колод із групами за мовою", async () => {
    useLocaleForTest(locale);
    at("/");
    const Page = (await import("@/app/page")).default;
    await check(<Page />, () => screen.findAllByRole("link", { name: "English" }));
  });

  it("тренажер: старт, сесія з перевіркою відповіді, підсумок", async () => {
    useLocaleForTest(locale);
    // Своя колода: сесія змінює прогрес, і він не має впливати на інші мови/тести
    const fresh = await getRepository().createDeck({ title: `Study ${locale}`, language: "en" });
    await getRepository().addCard({ deckId: fresh.id, term: "run", translation: "to jog" });
    at("/study", `deck=${fresh.id}`);
    const Page = (await import("@/app/study/page")).default;
    await check(<Page />, () => screen.findByText(new RegExp(dict().study.setup.due.replace("{n}", "\\d"))));

    render(<AppShell><Page /></AppShell>);
    await screen.findByText(new RegExp(dict().study.setup.due.replace("{n}", "\\d")));
    fireEvent.click(screen.getByRole("button", { name: dict().study.setup.start }));
    fireEvent.change(await screen.findByLabelText(new RegExp(dict().study.inputLabel.slice(0, 6))), { target: { value: "to jog" } });
    fireEvent.click(screen.getByRole("button", { name: dict().study.check }));
    await screen.findByText(dict().study.result.match);
    expect(cyrillicLeaks()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${dict().levels[3]}`) }));
    await screen.findByText(dict().study.sessionDone);
    expect(cyrillicLeaks()).toEqual([]);
  });

  it("«Додати» й порожній стан без колод", async () => {
    useLocaleForTest(locale);
    at("/add");
    const Page = (await import("@/app/add/page")).default;
    await check(<Page />, () => screen.findByLabelText(dict().addPage.termLabel));
  });

  it("імпорт: усі джерела, перегляд, помилки полів", async () => {
    useLocaleForTest(locale);
    at("/import");
    const Page = (await import("@/app/import/page")).default;
    await check(<Page />);
    await check(<Page />, async () => {
      fireEvent.click(screen.getByRole("button", { name: dict().importPage.sheet.load }));
      await screen.findByText(dict().errors.import.invalid_url);
    });
    await check(<Page />, async () => {
      fireEvent.click(screen.getByRole("radio", { name: dict().importPage.source.text }));
      fireEvent.change(screen.getByLabelText(dict().importPage.text.label), { target: { value: "a - b\nlonely" } });
      fireEvent.click(screen.getByRole("button", { name: dict().importPage.text.parse }));
      await screen.findByText(dict().importPage.preview.title);
    });
    await check(<Page />, async () => {
      fireEvent.click(screen.getByRole("radio", { name: dict().importPage.source.empty }));
      fireEvent.click(screen.getByRole("button", { name: dict().importPage.submit }));
      await screen.findByText(dict().deckForm.languageRequired);
    });
  });

  it("налаштування", async () => {
    useLocaleForTest(locale);
    at("/settings");
    const Page = (await import("@/app/settings/page")).default;
    await check(<Page />);
  });

  it("колода: слова, діалог видалення, редактори", async () => {
    useLocaleForTest(locale);
    at("/deck", `id=${deckId}`);
    const Page = (await import("@/app/deck/page")).default;
    await check(<Page />, () => screen.findByText("run"));
    await check(<Page />, async () => {
      await screen.findByText("run");
      fireEvent.click(screen.getByRole("button", { name: `${dict().wordActions.edit}: run` }));
      await screen.findByLabelText(dict().word.termLabel);
    });
    await check(<Page />, async () => {
      await screen.findByText("run");
      fireEvent.click(screen.getByRole("button", { name: dict().deckPage.editDeck }));
      await screen.findByLabelText(dict().deckForm.titleLabel);
    });
  });

  it("перемикач мови в шапці/налаштуваннях: <html lang> оновлюється через applyLocale", async () => {
    const { applyLocale } = await import("@/lib/i18n/locale");
    const root = { lang: "uk" };
    act(() => applyLocale(locale, root));
    expect(root.lang).toBe(locale);
  });
});