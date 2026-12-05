import type { Card, Direction } from "./types";

export type AnswerCheck = "empty" | "match" | "none";

/**
 * Нормалізація відповіді й еталона (ADR-017): NFC → один регістр → `.` і `,` у пробіл →
 * кілька пробілів в один → обрізання країв. Інші знаки (`!`, `?`, `;`, `-`, `'`) і діакритика не чіпаються.
 */
export function normalizeAnswer(s: string): string {
  return s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Порівняння введеної відповіді з еталоном. `empty` — нічого введено (після нормалізації), порівняння не виконується;
 * `match` — нормалізовані рядки рівні (слова й порядок збігаються); інакше `none`. Часткових збігів немає.
 * Оцінку картці не виставляє.
 */
export function checkAnswer(input: string, expected: string): AnswerCheck {
  const normalizedInput = normalizeAnswer(input);
  if (normalizedInput === "") return "empty";
  return normalizedInput === normalizeAnswer(expected) ? "match" : "none";
}

/** Еталонна відповідь: `forward` → переклад, `reverse` → слово. */
export function expectedAnswer(card: Pick<Card, "term" | "translation">, direction: Direction): string {
  return direction === "forward" ? card.translation : card.term;
}
