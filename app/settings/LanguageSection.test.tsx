import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { AVAILABLE_LOCALES, LOCALE_NAMES } from "@/lib/i18n/locale";
import { LanguageSection } from "./LanguageSection";

afterEach(() => window.localStorage.clear());

describe("LanguageSection", () => {
  it("показує доступні мови їхніми назвами, обрана — поточна", () => {
    render(<LanguageSection />);
    const select = screen.getByLabelText(t.settings.language.label) as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => o.textContent)).toEqual(AVAILABLE_LOCALES.map((l) => LOCALE_NAMES[l]));
    expect(select.value).toBe("uk");
    expect(screen.getByRole("heading", { level: 2, name: t.settings.language.title })).toBeTruthy();
  });
});