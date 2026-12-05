export type ClassValue = string | false | null | undefined;

/** Склеює класи, відкидаючи хибні значення. Без tailwind-merge (потрібен ADR). */
export function cx(...parts: ClassValue[]): string {
  return parts.filter(Boolean).join(" ");
}
