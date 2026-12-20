import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/lib/i18n/en";
import { pl } from "@/lib/i18n/pl";
import { uk } from "@/lib/i18n/uk";
import { SUPPORT_URLS } from "@/lib/support/config";
import { SUPPORT_STORAGE_KEY } from "@/lib/support/schedule";
import { SupportSection } from "./SupportSection";

const NOW = new Date("2026-12-20T12:00:00.000Z");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  window.localStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe("SupportSection (/settings)", () => {
  it("українською: заголовок, Ko-fi і Monobank у новій вкладці", () => {
    render(<SupportSection />);
    expect(screen.getByRole("heading", { name: uk.support.settingsTitle })).toBeTruthy();
    for (const [name, url] of [[uk.support.koFi, SUPPORT_URLS.koFi], [uk.support.monobank, SUPPORT_URLS.monobank]]) {
      const link = screen.getByRole("link", { name });
      expect(link.getAttribute("href")).toBe(url);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });

  it.each([["en", en], ["pl", pl]] as const)("%s: лише Ko-fi", (locale, dict) => {
    window.localStorage.setItem("lf.locale", locale);
    render(<SupportSection />);
    expect(screen.getByRole("heading", { name: dict.support.settingsTitle })).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: dict.support.koFi }).getAttribute("href")).toBe(SUPPORT_URLS.koFi);
  });

  it("клік по способу підтримки відкладає запит на головній на 90 днів", () => {
    render(<SupportSection />);
    fireEvent.click(screen.getByRole("link", { name: uk.support.koFi }));
    const stored = JSON.parse(window.localStorage.getItem(SUPPORT_STORAGE_KEY) ?? "null") as { nextShowAt: string };
    expect(stored.nextShowAt).toBe(new Date(2027, 2, 20).toISOString());
  });
});