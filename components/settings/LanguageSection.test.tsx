import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/en";
import { t } from "@/lib/i18n";
import { AVAILABLE_LOCALES, LOCALE_NAMES, LOCALE_STORAGE_KEY } from "@/lib/i18n/locale";
import { pl } from "@/lib/i18n/pl";
import { LanguageSection } from "./LanguageSection";

afterEach(() => window.localStorage.clear());

describe("LanguageSection", () => {
  it("показує доступні мови їхніми назвами (Українська, English, Polski), обрана — поточна", () => {
    render(<LanguageSection />);
    const select = screen.getByLabelText(t.settings.language.label) as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => o.textContent)).toEqual(AVAILABLE_LOCALES.map((l) => LOCALE_NAMES[l]));
    expect(Array.from(select.options).map((o) => o.textContent)).toEqual(["Українська", "English", "Polski"]);
    expect(select.value).toBe("uk");
    expect(screen.getByRole("heading", { level: 2, name: t.settings.language.title })).toBeTruthy();
  });

  it("вибір мови зберігається й одразу перемикає інтерфейс (en, pl, назад на uk)", () => {
    render(<LanguageSection />);
    const select = () => screen.getByRole("combobox") as HTMLSelectElement;

    act(() => {
      fireEvent.change(select(), { target: { value: "en" } });
    });
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(screen.getByRole("heading", { level: 2, name: en.settings.language.title })).toBeTruthy();
    expect(screen.getByLabelText(en.settings.language.label)).toBeTruthy();

    act(() => {
      fireEvent.change(select(), { target: { value: "pl" } });
    });
    expect(screen.getByRole("heading", { level: 2, name: pl.settings.language.title })).toBeTruthy();

    act(() => {
      fireEvent.change(select(), { target: { value: "uk" } });
    });
    expect(screen.getByRole("heading", { level: 2, name: t.settings.language.title })).toBeTruthy();
  });
});