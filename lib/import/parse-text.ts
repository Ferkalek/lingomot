import type { ParsedRow } from "../storage/repository";

/** Види роздільників у порядку пріоритету при рівності (ADR-025). */
export type SeparatorKind = "tab" | "dash" | "semicolon" | "colon" | "spaces";

const PRIORITY: readonly SeparatorKind[] = ["tab", "dash", "semicolon", "colon", "spaces"];

interface Found {
  index: number;
  length: number;
}

/** Перше входження роздільника цього виду в рядку (рядок уже обрізаний). */
function find(line: string, kind: SeparatorKind): Found | null {
  switch (kind) {
    case "tab": {
      const index = line.indexOf("\t");
      return index < 0 ? null : { index, length: 1 };
    }
    case "dash": {
      // «–» і «—» — з пробілами чи без; дефіс «-» — лише з пробілами з обох боків («well-known» не ділимо)
      const long = /[–—]/.exec(line);
      const hyphen = / - /.exec(line);
      const candidates: Found[] = [];
      if (long) candidates.push({ index: long.index, length: 1 });
      if (hyphen) candidates.push({ index: hyphen.index + 1, length: 1 });
      candidates.sort((a, b) => a.index - b.index);
      return candidates[0] ?? null;
    }
    case "semicolon": {
      const index = line.indexOf(";");
      return index < 0 ? null : { index, length: 1 };
    }
    case "colon": {
      const index = line.indexOf(":");
      return index < 0 ? null : { index, length: 1 };
    }
    case "spaces": {
      const match = / {2,}/.exec(line);
      return match ? { index: match.index, length: match[0].length } : null;
    }
  }
}

function splitLines(text: string): string[] {
  return text
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "");
}

/** Домінантний вид: той, що є в найбільшій кількості рядків; при рівності — за пріоритетом. `null`, якщо роздільників немає ніде. */
export function detectSeparator(lines: readonly string[]): SeparatorKind | null {
  let best: SeparatorKind | null = null;
  let bestCount = 0;
  for (const kind of PRIORITY) {
    const count = lines.filter((line) => find(line, kind) !== null).length;
    if (count > bestCount) {
      best = kind;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Текст → рядки імпорту: кожен непорожній рядок — запис, ділиться по першому входженню домінантного роздільника.
 * Рядок без роздільника: весь він у `term`, `translation` порожній (користувач виправить у таблиці перегляду).
 */
export function parseText(text: string): ParsedRow[] {
  const lines = splitLines(text);
  const dominant = detectSeparator(lines);

  return lines.map((line) => {
    const preferred = dominant ? find(line, dominant) : null;
    let found = preferred;
    if (!found) {
      for (const kind of PRIORITY) {
        found = find(line, kind);
        if (found) break;
      }
    }
    if (!found) return { term: line, translation: "" };
    return {
      term: line.slice(0, found.index).trim(),
      translation: line.slice(found.index + found.length).trim(),
    };
  });
}