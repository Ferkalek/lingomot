import { createEmptyCard, fsrs, generatorParameters, State, type Card as LibCard, type Grade as LibGrade } from "ts-fsrs";
import { addLocalDays, daysBetween } from "../time/days";
import type { Card, CardState, Direction, Grade, Level, Progress } from "./types";

/**
 * Єдине місце, що імпортує `ts-fsrs` (ADR-036). Решта коду бачить лише наші типи.
 *
 * Календарний день (ADR-007, ADR-038): бібліотеці передаються не справжні моменти часу,
 * а локальні календарні дати, відображені на північ UTC, — тож «минуло днів» завжди ціле
 * й не залежить від годин доби та переходу на літній/зимовий час. Власне `due` бібліотеки
 * не використовується: його рахуємо самі через `addLocalDays`.
 */

/** Цільова утримуваність (Q32): фіксована, без налаштування. */
export const REQUEST_RETENTION = 0.9;

/**
 * Пороги похідного рівня для чіпів (ADR-039, п. 3): стабільність у днях.
 * Нижче `LEVEL_2_MIN_STABILITY` — рівень 1; від неї до `LEVEL_3_MIN_STABILITY` — 2; далі — 3.
 */
export const LEVEL_2_MIN_STABILITY = 1;
export const LEVEL_3_MIN_STABILITY = 3;

const scheduler = fsrs(
  generatorParameters({
    request_retention: REQUEST_RETENTION,
    enable_fuzz: false,
    // без хвилинних кроків: після будь-якої оцінки картка одразу у стані review (ADR-038)
    learning_steps: [],
    relearning_steps: [],
  }),
);

const calendarTime = (date: Date): Date => new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

const STATE_FROM_LIB: Record<State, CardState> = {
  [State.New]: "new",
  [State.Learning]: "learning",
  [State.Review]: "review",
  [State.Relearning]: "relearning",
};

const STATE_TO_LIB: Record<CardState, State> = {
  new: State.New,
  learning: State.Learning,
  review: State.Review,
  relearning: State.Relearning,
};

/** Стан нової (ще не показаної) картки. */
export function emptyFsrsProgress(): Progress {
  return { lastShownAt: null, due: null, stability: 0, difficulty: 0, state: "new", reps: 0, lapses: 0 };
}

function toLibraryCard(progress: Progress, libNow: Date): LibCard {
  const lastShown = progress.lastShownAt === null ? null : new Date(progress.lastShownAt);
  if (progress.state === "new" || lastShown === null || Number.isNaN(lastShown.getTime())) {
    return createEmptyCard(libNow);
  }
  const lastReview = calendarTime(lastShown);
  const due = progress.due === null ? lastReview : calendarTime(new Date(progress.due));
  return {
    due,
    stability: progress.stability,
    difficulty: progress.difficulty,
    elapsed_days: 0,
    scheduled_days: Math.max(0, Math.round((due.getTime() - lastReview.getTime()) / 86_400_000)),
    learning_steps: 0,
    reps: progress.reps,
    lapses: progress.lapses,
    state: STATE_TO_LIB[progress.state],
    last_review: lastReview,
  };
}

/**
 * Новий стан після оцінки `grade` у момент `now`. Вхідний стан не мутується.
 * Оцінки 2–4: `due` — початок локального дня через max(1, інтервал) днів (мінімум наступний день).
 * Оцінка 1: `due = now` — картка лишається «до повторення» (ADR-038).
 */
export function scheduleReview(progress: Progress, grade: Grade, now: Date): Progress {
  const libNow = calendarTime(now);
  const { card } = scheduler.next(toLibraryCard(progress, libNow), libNow, grade as LibGrade);
  const iso = now.toISOString();
  const due = grade === 1 ? iso : addLocalDays(now, Math.max(1, card.scheduled_days)).toISOString();
  return {
    lastShownAt: iso,
    due,
    stability: card.stability,
    difficulty: card.difficulty,
    state: STATE_FROM_LIB[card.state],
    reps: card.reps,
    lapses: card.lapses,
  };
}

/** Прогнозований інтервал у календарних днях для кожної оцінки (0 = «одразу»); для підписів кнопок. */
export function previewIntervals(progress: Progress, now: Date): Record<Grade, number> {
  const days = (grade: Grade): number => {
    const next = scheduleReview(progress, grade, now);
    return next.due === null ? 0 : Math.max(0, daysBetween(now, new Date(next.due)));
  };
  return { 1: days(1), 2: days(2), 3: days(3), 4: days(4) };
}

/** Чи картка «до повторення» у цьому напрямку (ADR-016, ADR-035): не показувалась або `due ≤ now`. */
export function isReviewDue(progress: Progress, now: Date): boolean {
  if (progress.lastShownAt === null || progress.due === null) return true;
  const due = Date.parse(progress.due);
  return Number.isNaN(due) || due <= now.getTime();
}

/** Похідний рівень для чіпів (ADR-039, п. 3). */
export function levelOf(progress: Progress): Level {
  if (progress.state !== "review" || progress.stability < LEVEL_2_MIN_STABILITY) return 1;
  return progress.stability < LEVEL_3_MIN_STABILITY ? 2 : 3;
}

/**
 * Початковий стан зі старого `level`/`lastShownAt` (Dexie v3, резервна копія v1, колонки C/D таблиці; ADR-039, п. 4).
 * Рівень 1 — «забута»: `due = now`; рівні 2 і 3 — стабільність 1 і 3 дні, `due` збігається зі старим розкладом
 * (початок локального дня `lastShownAt` + 1 або 3 дні).
 */
export function fromLegacyLevel(level: Level, lastShownAt: string | null, now: Date): Progress {
  if (lastShownAt === null) return emptyFsrsProgress();
  const shown = new Date(lastShownAt);
  if (Number.isNaN(shown.getTime())) return emptyFsrsProgress();
  const iso = shown.toISOString();
  if (level === 1) {
    return { ...scheduleReview(emptyFsrsProgress(), 1, shown), lastShownAt: iso, due: now.toISOString() };
  }
  const stability = level === 2 ? 1 : 3;
  const initial = scheduleReview(emptyFsrsProgress(), 3, shown);
  return {
    ...initial,
    lastShownAt: iso,
    due: addLocalDays(shown, level === 2 ? 1 : 3).toISOString(),
    stability,
  };
}

/**
 * Нова картка після оцінки: змінюється лише прогрес зазначеного напрямку (ADR-018) і `updatedAt`;
 * вхідна картка не мутується. Єдине місце, де оцінка застосовується до картки (черга й сховище).
 */
export function applyGrade(card: Card, direction: Direction, grade: Grade, now: Date): Card {
  return {
    ...card,
    progress: { ...card.progress, [direction]: scheduleReview(card.progress[direction], grade, now) },
    updatedAt: now.toISOString(),
  };
}
