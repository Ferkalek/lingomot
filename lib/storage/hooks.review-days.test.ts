import "fake-indexeddb/auto";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyFsrsProgress } from "@/lib/domain/fsrs";
import type { ReviewLog } from "@/lib/domain/types";
import { useReviewDays } from "./hooks";
import { getRepository } from "./index";

const repo = getRepository();

function log(day: number): ReviewLog {
  const progress = emptyFsrsProgress();
  return {
    id: `r-${day}`, cardId: "c", deckId: "d", direction: "forward", grade: 3,
    reviewedAt: `2026-11-${String(day).padStart(2, "0")}T12:00:00.000Z`, before: progress, after: progress,
  };
}

beforeEach(async () => {
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: Array.from({ length: 5 }, (_, i) => log(i + 1)) });
});
afterEach(() => vi.restoreAllMocks());

describe("useReviewDays", () => {
  it("спершу undefined, потім кількість днів", async () => {
    const { result } = renderHook(() => useReviewDays());
    expect(result.current).toBeUndefined();
    await waitFor(() => expect(result.current).toBe(5));
  });

  it("`limit` обмежує результат порогом і передається в сховище", async () => {
    const spy = vi.spyOn(repo, "countReviewDays");
    const { result } = renderHook(() => useReviewDays(3));
    await waitFor(() => expect(result.current).toBe(3));
    expect(spy).toHaveBeenCalledWith(3);
  });

  it("`enabled = false` — 0 одразу, журнал не читається", async () => {
    const spy = vi.spyOn(repo, "countReviewDays");
    const { result } = renderHook(() => useReviewDays(7, false));
    expect(result.current).toBe(0);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(result.current).toBe(0);
    expect(spy).not.toHaveBeenCalled();
  });

  it("оновлюється, коли з'являється новий день повторень", async () => {
    const { result } = renderHook(() => useReviewDays());
    await waitFor(() => expect(result.current).toBe(5));
    await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: Array.from({ length: 6 }, (_, i) => log(i + 1)) });
    await waitFor(() => expect(result.current).toBe(6));
  });
});