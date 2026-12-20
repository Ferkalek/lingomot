import Dexie, { type Table } from "dexie";
import { normalizeLegacyLanguage } from "../domain/languages";
import { applyGrade, emptyFsrsProgress, fromLegacyLevel } from "../domain/fsrs";
import type { Card, Deck, Direction, Grade, Progress, ReviewLog } from "../domain/types";
import type { BackupV2 } from "./backup";
import { migrateLegacyProgress } from "./legacy";
import {
  RepositoryError,
  type NewCard,
  type NewDeck,
  type ParsedRow,
  type Repository,
} from "./repository";

const MAX_LANGUAGE_LENGTH = 40;

/**
 * Схема IndexedDB. Міграції — лише вперед: нова схема = новий `this.version(n + 1)`
 * (з `.upgrade()`, якщо треба перетворити дані) і тест на дані попередньої версії.
 */
export class LingomotDB extends Dexie {
  // `declare`: звичайні поля класу перекрили б таблиці, які Dexie створює сам
  declare decks: Table<Deck, string>;
  declare cards: Table<Card, string>;
  declare reviews: Table<ReviewLog, string>;

  constructor(name = "lingomot") {
    super(name);
    this.version(1).stores({
      decks: "id, title",
      cards: "id, deckId",
    });
    // v2 (ADR-034): мова колоди — код зі списку. Старий довільний текст («англійська») зіставляється з кодом, невпізнане лишається як є.
    this.version(2)
      .stores({
        decks: "id, title",
        cards: "id, deckId",
      })
      .upgrade((tx) =>
        tx
          .table<Deck, string>("decks")
          .toCollection()
          .modify((deck) => {
            if (deck.language) deck.language = normalizeLegacyLanguage(deck.language);
          }),
      );
    // v3 (M8, ADR-039): прогрес — стан повторення замість `level`; нова таблиця журналу повторень.
    // Старий `{ level, lastShownAt }` перетворюється через `fromLegacyLevel`; вже нові записи не чіпаються.
    this.version(3)
      .stores({
        decks: "id, title",
        cards: "id, deckId",
        reviews: "id, cardId, deckId",
      })
      .upgrade((tx) => {
        const now = new Date();
        return tx
          .table<Card, string>("cards")
          .toCollection()
          .modify((card) => {
            const progress = card.progress as unknown as Record<Direction, unknown>;
            for (const direction of ["forward", "reverse"] as const) {
              progress[direction] = migrateLegacyProgress(progress[direction], now);
            }
          });
      });
  }
}

export interface DexieRepositoryOptions {
  now?: () => Date;
  newId?: () => string;
}

const titleKey = (title: string): string => title.trim().toLocaleLowerCase();

function normalizeLanguage(language: string | undefined): string | undefined {
  const value = (language ?? "").trim().slice(0, MAX_LANGUAGE_LENGTH).trim();
  return value === "" ? undefined : value;
}

export class DexieRepository implements Repository {
  private readonly db: LingomotDB;
  private readonly now: () => Date;
  private readonly newId: () => string;

  constructor(db: LingomotDB = new LingomotDB(), options: DexieRepositoryOptions = {}) {
    this.db = db;
    this.now = options.now ?? (() => new Date());
    this.newId = options.newId ?? (() => crypto.randomUUID());
  }

  private async assertTitleFree(title: string, exceptId?: string): Promise<void> {
    const key = titleKey(title);
    const clash = await this.db.decks.filter((d) => d.id !== exceptId && titleKey(d.title) === key).first();
    if (clash) throw new RepositoryError("duplicate_title");
  }

  private makeDeck(input: NewDeck): Deck {
    const iso = this.now().toISOString();
    const deck: Deck = { id: this.newId(), title: input.title.trim(), createdAt: iso, updatedAt: iso };
    const language = normalizeLanguage(input.language);
    if (language) deck.language = language;
    return deck;
  }

  private makeCard(
    deckId: string,
    term: string,
    translation: string,
    progress: Partial<Record<Direction, Progress>> | undefined,
  ): Card {
    const iso = this.now().toISOString();
    return {
      id: this.newId(),
      deckId,
      term,
      translation,
      progress: {
        forward: progress?.forward ?? emptyFsrsProgress(),
        reverse: progress?.reverse ?? emptyFsrsProgress(),
      },
      createdAt: iso,
      updatedAt: iso,
    };
  }

  listDecks(): Promise<Deck[]> {
    return this.db.decks.toArray();
  }

  getDeck(id: string): Promise<Deck | undefined> {
    return this.db.decks.get(id);
  }

  createDeck(input: NewDeck): Promise<Deck> {
    return this.db.transaction("rw", this.db.decks, async () => {
      await this.assertTitleFree(input.title);
      const deck = this.makeDeck(input);
      await this.db.decks.add(deck);
      return deck;
    });
  }

  updateDeck(id: string, patch: Partial<Pick<Deck, "title" | "language">>): Promise<Deck> {
    return this.db.transaction("rw", this.db.decks, async () => {
      const deck = await this.db.decks.get(id);
      if (!deck) throw new RepositoryError("not_found");
      const next: Deck = { ...deck, updatedAt: this.now().toISOString() };
      if (patch.title !== undefined) {
        next.title = patch.title.trim();
        await this.assertTitleFree(next.title, id);
      }
      if (patch.language !== undefined) {
        const language = normalizeLanguage(patch.language);
        if (language) next.language = language;
        else delete next.language;
      }
      await this.db.decks.put(next);
      return next;
    });
  }

  deleteDeck(id: string): Promise<void> {
    return this.db.transaction("rw", this.db.decks, this.db.cards, this.db.reviews, async () => {
      await this.db.reviews.where("deckId").equals(id).delete();
      await this.db.cards.where("deckId").equals(id).delete();
      await this.db.decks.delete(id);
    });
  }

  listCards(deckId: string): Promise<Card[]> {
    return this.db.cards.where("deckId").equals(deckId).toArray();
  }

  addCard(input: NewCard): Promise<Card> {
    return this.db.transaction("rw", this.db.decks, this.db.cards, async () => {
      if (!(await this.db.decks.get(input.deckId))) throw new RepositoryError("not_found");
      const card = this.makeCard(input.deckId, input.term, input.translation, input.progress);
      await this.db.cards.add(card);
      return card;
    });
  }

  updateCard(id: string, patch: Partial<Pick<Card, "term" | "translation">>): Promise<Card> {
    return this.db.transaction("rw", this.db.cards, async () => {
      const card = await this.db.cards.get(id);
      if (!card) throw new RepositoryError("not_found");
      const next: Card = { ...card, updatedAt: this.now().toISOString() };
      if (patch.term !== undefined) next.term = patch.term;
      if (patch.translation !== undefined) next.translation = patch.translation;
      await this.db.cards.put(next);
      return next;
    });
  }

  rateCard(id: string, direction: Direction, grade: Grade, now: Date): Promise<Card> {
    return this.db.transaction("rw", this.db.cards, this.db.reviews, async () => {
      const card = await this.db.cards.get(id);
      if (!card) throw new RepositoryError("not_found");
      const next = applyGrade(card, direction, grade, now);
      const log: ReviewLog = {
        id: this.newId(),
        cardId: card.id,
        deckId: card.deckId,
        direction,
        grade,
        reviewedAt: now.toISOString(),
        before: card.progress[direction],
        after: next.progress[direction],
      };
      await this.db.cards.put(next);
      await this.db.reviews.add(log);
      return next;
    });
  }

  async countReviewDays(limit?: number): Promise<number> {
    const days = new Set<string>();
    // `until` зупиняє курсор IndexedDB: журнал не вантажиться в пам'ять цілком і не читається далі порога
    await this.db.reviews
      .toCollection()
      .until(() => limit !== undefined && days.size >= limit)
      .each(({ reviewedAt }) => {
        const date = new Date(reviewedAt);
        days.add(`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`);
      });
    return days.size;
  }

  deleteCard(id: string): Promise<void> {
    return this.db.transaction("rw", this.db.cards, this.db.reviews, async () => {
      await this.db.reviews.where("cardId").equals(id).delete();
      await this.db.cards.delete(id);
    });
  }

  createDeckWithCards(input: NewDeck, rows: readonly ParsedRow[]): Promise<Deck> {
    return this.db.transaction("rw", this.db.decks, this.db.cards, async () => {
      await this.assertTitleFree(input.title);
      const deck = this.makeDeck(input);
      const now = this.now();
      const cards = rows.map((row) =>
        this.makeCard(deck.id, row.term, row.translation, {
          forward: fromLegacyLevel(row.level ?? 1, row.lastShownAt ?? null, now),
        }),
      );
      await this.db.decks.add(deck);
      await this.db.cards.bulkAdd(cards);
      return deck;
    });
  }

  exportAll(): Promise<BackupV2> {
    return this.db.transaction("r", this.db.decks, this.db.cards, this.db.reviews, async () => ({
      version: 2 as const,
      exportedAt: this.now().toISOString(),
      decks: await this.db.decks.toArray(),
      cards: await this.db.cards.toArray(),
      reviews: await this.db.reviews.toArray(),
    }));
  }

  importAll(data: BackupV2): Promise<void> {
    return this.db.transaction("rw", this.db.decks, this.db.cards, this.db.reviews, async () => {
      await this.db.decks.clear();
      await this.db.cards.clear();
      await this.db.reviews.clear();
      await this.db.decks.bulkAdd(data.decks);
      await this.db.cards.bulkAdd(data.cards);
      await this.db.reviews.bulkAdd(data.reviews);
    });
  }
}