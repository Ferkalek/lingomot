import "fake-indexeddb/auto";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyFsrsProgress } from "@/lib/domain/fsrs";
import type { ReviewLog } from "@/lib/domain/types";
import { en } from "@/lib/i18n/en";
import { uk } from "@/lib/i18n/uk";
import { resetInstallStateForTests, startInstallCapture } from "@/lib/pwa/install";
import { getRepository } from "@/lib/storage";
import { SUPPORT_URLS } from "@/lib/support/config";
import { SUPPORT_STORAGE_KEY } from "@/lib/support/schedule";
import { HomePrompts } from "./SupportPrompt";

const repo = getRepository();
const NOW = new Date("2026-12-20T12:00:00.000Z");

function log(day: number): ReviewLog {
  const progress = emptyFsrsProgress();
  return {
    id: `r-${day}`, cardId: "c", deckId: "d", direction: "forward", grade: 3,
    reviewedAt: `2026-12-${String(day).padStart(2, "0")}T12:00:00.000Z`, before: progress, after: progress,
  };
}

async function seedReviewDays(count: number) {
  await repo.importAll({ version: 2, exportedAt: NOW.toISOString(), decks: [], cards: [], reviews: Array.from({ length: count }, (_, i) => log(i + 1)) });
}

function installEvent() {
  const event = new Event("beforeinstallprompt", { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
  event.prompt = async () => undefined;
  event.userChoice = Promise.resolve({ outcome: "accepted" });
  return event;
}

const savedNextShowAt = (): string | null => (JSON.parse(window.localStorage.getItem(SUPPORT_STORAGE_KEY) ?? "null") as { nextShowAt: string } | null)?.nextShowAt ?? null;
/** Початок локального дня через n днів від NOW — як `addLocalDays` */
const dayIso = (n: number) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n).toISOString();

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); // лише Date: таймери лишаються справжніми для waitFor/IndexedDB
  vi.setSystemTime(NOW);
  window.localStorage.clear();
  resetInstallStateForTests();
  startInstallCapture();
  await seedReviewDays(0);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("HomePrompts: підтримка автора", () => {
  it("менше 7 днів повторень — нічого не показує", async () => {
    await seedReviewDays(6);
    const spy = vi.spyOn(repo, "countReviewDays");
    const { container } = render(<HomePrompts />);
    await waitFor(() => expect(spy).toHaveBeenCalled());
    await act(async () => undefined);
    expect(container.innerHTML).toBe("");
  });

  it("7 днів повторень — банер із Ko-fi і Monobank (українською)", async () => {
    await seedReviewDays(7);
    render(<HomePrompts />);
    expect(await screen.findByText(uk.support.title)).toBeTruthy();
    expect(screen.getByRole("link", { name: uk.support.koFi }).getAttribute("href")).toBe(SUPPORT_URLS.koFi);
    expect(screen.getByRole("link", { name: uk.support.monobank }).getAttribute("href")).toBe(SUPPORT_URLS.monobank);
  });

  it("англійською — лише Ko-fi, без Monobank", async () => {
    window.localStorage.setItem("lf.locale", "en");
    await seedReviewDays(7);
    render(<HomePrompts />);
    expect(await screen.findByText(en.support.title)).toBeTruthy();
    expect(screen.getByRole("link", { name: en.support.koFi })).toBeTruthy();
    expect(screen.queryByRole("link", { name: uk.support.monobank })).toBeNull();
    expect(screen.queryByText(en.support.monobank)).toBeNull();
  });

  it("без мережі не показується навіть після 7 днів", async () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    await seedReviewDays(7);
    const spy = vi.spyOn(repo, "countReviewDays");
    const { container } = render(<HomePrompts />);
    await waitFor(() => expect(spy).toHaveBeenCalled());
    await act(async () => undefined);
    expect(container.innerHTML).toBe("");
  });

  it("«Не зараз» відкладає на 14 днів і ховає банер", async () => {
    await seedReviewDays(7);
    render(<HomePrompts />);
    fireEvent.click(await screen.findByRole("button", { name: uk.support.later }));
    expect(savedNextShowAt()).toBe(dayIso(14));
    await waitFor(() => expect(screen.queryByText(uk.support.title)).toBeNull());
  });

  it("клік «Підтримати» відкладає на 90 днів", async () => {
    await seedReviewDays(7);
    render(<HomePrompts />);
    fireEvent.click(await screen.findByRole("link", { name: uk.support.koFi }));
    expect(savedNextShowAt()).toBe(dayIso(90));
    await waitFor(() => expect(screen.queryByText(uk.support.title)).toBeNull());
  });

  it("розклад у майбутньому — не показує, і журнал повторень не читається", async () => {
    window.localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify({ nextShowAt: dayIso(5) }));
    await seedReviewDays(30);
    const spy = vi.spyOn(repo, "countReviewDays");
    const { container } = render(<HomePrompts />);
    await act(async () => undefined);
    expect(container.innerHTML).toBe("");
    expect(spy).not.toHaveBeenCalled();
  });

  it("розклад настав — показує навіть без днів повторень", async () => {
    window.localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify({ nextShowAt: dayIso(-1) }));
    render(<HomePrompts />);
    expect(await screen.findByText(uk.support.title)).toBeTruthy();
  });

  it("поки розкладу немає, журнал читається лише до порога 7", async () => {
    await seedReviewDays(7);
    const spy = vi.spyOn(repo, "countReviewDays");
    render(<HomePrompts />);
    await screen.findByText(uk.support.title);
    expect(spy).toHaveBeenCalledWith(7);
  });
});

describe("HomePrompts: пріоритет банерів (ADR-046)", () => {
  it("без підтримки показується пропозиція встановлення", async () => {
    render(<HomePrompts />);
    act(() => {
      window.dispatchEvent(installEvent());
    });
    expect(await screen.findByText(uk.pwa.install.title)).toBeTruthy();
    expect(screen.queryByText(uk.support.title)).toBeNull();
  });

  it("обидва готові — спершу підтримка, не встановлення", async () => {
    await seedReviewDays(7);
    render(<HomePrompts />);
    act(() => {
      window.dispatchEvent(installEvent());
    });
    expect(await screen.findByText(uk.support.title)).toBeTruthy();
    expect(screen.queryByText(uk.pwa.install.title)).toBeNull();
  });

  it("«Не зараз» одразу відкриває пропозицію встановлення", async () => {
    await seedReviewDays(7);
    render(<HomePrompts />);
    act(() => {
      window.dispatchEvent(installEvent());
    });
    fireEvent.click(await screen.findByRole("button", { name: uk.support.later }));
    expect(await screen.findByText(uk.pwa.install.title)).toBeTruthy();
    expect(screen.queryByText(uk.support.title)).toBeNull();
  });

  it("після кліку «Підтримати» встановлення в цій вкладці не показується", async () => {
    await seedReviewDays(7);
    render(<HomePrompts />);
    act(() => {
      window.dispatchEvent(installEvent());
    });
    fireEvent.click(await screen.findByRole("link", { name: uk.support.koFi }));
    await waitFor(() => expect(screen.queryByText(uk.support.title)).toBeNull());
    expect(screen.queryByText(uk.pwa.install.title)).toBeNull();
  });
});