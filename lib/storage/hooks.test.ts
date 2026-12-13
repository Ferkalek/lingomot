import { emptyFsrsProgress, scheduleReview } from "@/lib/domain/fsrs";
import "fake-indexeddb/auto";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCards, useDecks } from "./hooks";
import { getRepository } from "./index";

const repo = getRepository();

beforeEach(async () => {
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
});

describe("useDecks", () => {
  it("спершу undefined (завантаження), потім список", async () => {
    const { result } = renderHook(() => useDecks());
    expect(result.current).toBeUndefined();
    await waitFor(() => expect(result.current).toEqual([]));
  });

  it("сам оновлюється при створенні, перейменуванні й видаленні колоди", async () => {
    const { result } = renderHook(() => useDecks());
    await waitFor(() => expect(result.current).toEqual([]));

    let id = "";
    await act(async () => {
      id = (await repo.createDeck({ title: "A" })).id;
    });
    await waitFor(() => expect(result.current?.map((d) => d.title)).toEqual(["A"]));

    await act(async () => {
      await repo.updateDeck(id, { title: "B", language: "pl" });
    });
    await waitFor(() => expect(result.current?.[0]).toMatchObject({ title: "B", language: "pl" }));

    await act(async () => {
      await repo.deleteDeck(id);
    });
    await waitFor(() => expect(result.current).toEqual([]));
  });
});

describe("useCards", () => {
  it("без deckId — порожній список", async () => {
    const { result } = renderHook(() => useCards(null));
    await waitFor(() => expect(result.current).toEqual([]));
  });

  it("показує слова лише своєї колоди й оновлюється", async () => {
    const a = await repo.createDeck({ title: "A" });
    const b = await repo.createDeck({ title: "B" });
    const { result } = renderHook(() => useCards(a.id));
    expect(result.current).toBeUndefined();
    await waitFor(() => expect(result.current).toEqual([]));

    let cardId = "";
    await act(async () => {
      cardId = (await repo.addCard({ deckId: a.id, term: "run", translation: "бігти" })).id;
      await repo.addCard({ deckId: b.id, term: "other", translation: "інше" });
    });
    await waitFor(() => expect(result.current?.map((c) => c.term)).toEqual(["run"]));

    const now = new Date("2026-06-20T08:00:00.000Z");
    await act(async () => {
      await repo.rateCard(cardId, "reverse", 3, now);
    });
    await waitFor(() =>
      expect(result.current?.[0]?.progress.reverse).toEqual(scheduleReview(emptyFsrsProgress(), 3, now)),
    );

    await act(async () => {
      await repo.updateCard(cardId, { translation: "бігати" });
    });
    await waitFor(() => expect(result.current?.[0]?.translation).toBe("бігати"));

    await act(async () => {
      await repo.deleteCard(cardId);
    });
    await waitFor(() => expect(result.current).toEqual([]));
  });

  it("зміна deckId перезавантажує список", async () => {
    const a = await repo.createDeck({ title: "A" });
    const b = await repo.createDeck({ title: "B" });
    await repo.addCard({ deckId: a.id, term: "a1", translation: "x" });
    await repo.addCard({ deckId: b.id, term: "b1", translation: "y" });
    const { result, rerender } = renderHook(({ id }) => useCards(id), { initialProps: { id: a.id } });
    await waitFor(() => expect(result.current?.map((c) => c.term)).toEqual(["a1"]));
    rerender({ id: b.id });
    await waitFor(() => expect(result.current?.map((c) => c.term)).toEqual(["b1"]));
  });

  it("видалення колоди очищає список її слів", async () => {
    const a = await repo.createDeck({ title: "A" });
    await repo.addCard({ deckId: a.id, term: "a1", translation: "x" });
    const { result } = renderHook(() => useCards(a.id));
    await waitFor(() => expect(result.current).toHaveLength(1));
    await act(async () => {
      await repo.deleteDeck(a.id);
    });
    await waitFor(() => expect(result.current).toEqual([]));
  });
});
