import { describe, expect, it } from "vitest";
import { en } from "./en";
import { getDictionary } from "./index";
import { AVAILABLE_LOCALES, type Locale } from "./locale";
import { pl } from "./pl";
import { uk } from "./uk";

type Leaf = { path: string; value: string };

/** Усі рядки словника з шляхами (`nav.decks`, `decks.empty.steps.0`); об'єкти множини теж розгортаються. */
function leaves(node: unknown, path = ""): Leaf[] {
  if (typeof node === "string") return [{ path, value: node }];
  if (Array.isArray(node)) return node.flatMap((item, i) => leaves(item, `${path}.${i}`));
  if (node && typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) => leaves(value, path ? `${path}.${key}` : key));
  }
  throw new Error(`Недопустиме значення в словнику: ${path}`);
}

const placeholders = (text: string) => (text.match(/\{[a-z]+\}/gi) ?? []).sort().join(",");

const translations = { en, pl } as const;

describe("словники інтерфейсу", () => {
  it("getDictionary повертає словник кожної доступної мови", () => {
    expect(getDictionary("uk")).toBe(uk);
    expect(getDictionary("en")).toBe(en);
    expect(getDictionary("pl")).toBe(pl);
    expect(AVAILABLE_LOCALES).toEqual(["uk", "en", "pl"]);
  });

  const base = leaves(uk);

  for (const [locale, dict] of Object.entries(translations)) {
    describe(locale, () => {
      const own = leaves(dict);
      const byPath = new Map(own.map((leaf) => [leaf.path, leaf.value]));

      it("ті самі ключі, що й в українському (з урахуванням форм множини своєї мови)", () => {
        const pluralPath = (path: string) => /\.(zero|one|two|few|many|other)$/.test(path);
        const strip = (leavesList: Leaf[]) => leavesList.filter((leaf) => !pluralPath(leaf.path)).map((leaf) => leaf.path).sort();
        expect(strip(own)).toEqual(strip(base));
      });

      it("жодного порожнього рядка", () => {
        expect(own.filter((leaf) => leaf.value.trim() === "").map((leaf) => leaf.path)).toEqual([]);
      });

      it("плейсхолдери ({n}, {name}, {title}…) збігаються з українським", () => {
        const wrong = base
          .filter((leaf) => !/\.(zero|one|two|few|many|other)$/.test(leaf.path))
          .filter((leaf) => placeholders(leaf.value) !== placeholders(byPath.get(leaf.path) ?? ""))
          .map((leaf) => leaf.path);
        expect(wrong).toEqual([]);
      });

      it("жодного неперекладеного (кириличного) тексту", () => {
        expect(own.filter((leaf) => /[А-Яа-яІіЇїЄєҐґ]/.test(leaf.value)).map((leaf) => leaf.path)).toEqual([]);
      });
    });
  }

  it("форми множини: є всі категорії мови, кожна містить {n}", () => {
    const pluralKeys = ["words", "deckCount", "shown.daysAgo", "importPage.preview.needFix", "interval.days", "interval.weeks", "interval.years"];
    const dicts: [Locale, typeof uk][] = [["uk", uk], ["en", en], ["pl", pl]];
    for (const [locale, dict] of dicts) {
      const categories = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
      for (const key of pluralKeys) {
        const forms = key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], dict) as Record<string, string>;
        for (const category of categories) {
          expect(forms[category], `${locale}: ${key}.${category}`).toBeTruthy();
          expect(forms[category], `${locale}: ${key}.${category}`).toContain("{n}");
        }
        expect(forms.other, `${locale}: ${key}.other`).toBeTruthy();
      }
    }
  });

  it("однакова кількість кроків порожнього стану", () => {
    expect(en.decks.empty.steps).toHaveLength(uk.decks.empty.steps.length);
    expect(pl.decks.empty.steps).toHaveLength(uk.decks.empty.steps.length);
  });
});