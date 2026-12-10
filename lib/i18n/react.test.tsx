import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { en } from "./en";
import { pl } from "./pl";
import { uk } from "./uk";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY } from "./locale";
import { setLocale, subscribeLocale, useLocale, useT } from "./react";

afterEach(() => window.localStorage.clear());

describe("useLocale / useT", () => {
  it("за замовчуванням — типова мова й словник uk", () => {
    expect(renderHook(() => useLocale()).result.current).toBe(DEFAULT_LOCALE);
    expect(renderHook(() => useT()).result.current).toBe(uk);
  });

  it("невідома збережена мова ігнорується", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "xx");
    expect(renderHook(() => useLocale()).result.current).toBe(DEFAULT_LOCALE);
  });

  it("збережена en/pl дає відповідний словник; перемикання оновлює підписаних одразу", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "pl");
    const { result } = renderHook(() => ({ locale: useLocale(), t: useT() }));
    expect(result.current.locale).toBe("pl");
    expect(result.current.t).toBe(pl);
    act(() => setLocale("en"));
    expect(result.current.locale).toBe("en");
    expect(result.current.t).toBe(en);
    expect(result.current.t.nav.decks).toBe("Decks");
  });

  it("setLocale записує мову й сповіщує підписників", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeLocale(listener);
    act(() => setLocale("uk"));
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("uk");
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    act(() => setLocale("uk"));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});