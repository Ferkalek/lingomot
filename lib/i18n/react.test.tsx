import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { uk } from "./uk";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY } from "./locale";
import { setLocale, subscribeLocale, useLocale, useT } from "./react";

afterEach(() => window.localStorage.clear());

describe("useLocale / useT", () => {
  it("за замовчуванням — типова мова й словник uk", () => {
    expect(renderHook(() => useLocale()).result.current).toBe(DEFAULT_LOCALE);
    expect(renderHook(() => useT()).result.current).toBe(uk);
  });

  it("недоступна збережена мова ігнорується", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    expect(renderHook(() => useLocale()).result.current).toBe(DEFAULT_LOCALE);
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
