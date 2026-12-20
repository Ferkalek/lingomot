import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  deferSupportUntil,
  getServerNextSupportAt,
  nextAfterLater,
  nextAfterSupport,
  readNextSupportAt,
  shouldShowSupport,
  subscribeSupport,
  SUPPORT_STORAGE_KEY,
} from "./schedule";

const NOW = new Date("2026-12-20T12:00:00.000Z");
const base = { reviewDays: 0, nextShowAt: null, now: NOW, online: true, hasUrl: true };

describe("shouldShowSupport", () => {
  it("розкладу ще немає: показ лише з 7 різних днів повторень", () => {
    expect(shouldShowSupport({ ...base, reviewDays: 6 })).toBe(false);
    expect(shouldShowSupport({ ...base, reviewDays: 7 })).toBe(true);
    expect(shouldShowSupport({ ...base, reviewDays: 30 })).toBe(true);
  });

  it("розклад є: кількість днів не має значення, лише момент `nextShowAt`", () => {
    const future = "2026-12-21T00:00:00.000Z";
    const past = "2026-12-19T00:00:00.000Z";
    expect(shouldShowSupport({ ...base, reviewDays: 100, nextShowAt: future })).toBe(false);
    expect(shouldShowSupport({ ...base, reviewDays: 0, nextShowAt: past })).toBe(true);
  });

  it("рівно в момент `nextShowAt` — уже показуємо", () => {
    expect(shouldShowSupport({ ...base, nextShowAt: NOW.toISOString() })).toBe(true);
  });

  it("нерозбірна дата розкладу — не показуємо (а не показуємо завжди)", () => {
    expect(shouldShowSupport({ ...base, reviewDays: 100, nextShowAt: "not-a-date" })).toBe(false);
  });

  it("без мережі або без посилань — ніколи", () => {
    expect(shouldShowSupport({ ...base, reviewDays: 100, online: false })).toBe(false);
    expect(shouldShowSupport({ ...base, reviewDays: 100, hasUrl: false })).toBe(false);
    expect(shouldShowSupport({ ...base, nextShowAt: "2026-01-01T00:00:00.000Z", online: false })).toBe(false);
  });
});

const originalTz = process.env.TZ;
afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe.each(["Europe/Warsaw", "Europe/Kyiv", "America/New_York", "UTC"])("відкладення у зоні %s", (tz) => {
  it("«Не зараз» — початок локального дня через 14 днів; «Підтримати» — через 90", () => {
    process.env.TZ = tz;
    const now = new Date(2026, 11, 20, 23, 30);
    const later = nextAfterLater(now);
    const supported = nextAfterSupport(now);
    expect([later.getFullYear(), later.getMonth(), later.getDate(), later.getHours(), later.getMinutes()]).toEqual([2027, 0, 3, 0, 0]);
    expect([supported.getFullYear(), supported.getMonth(), supported.getDate(), supported.getHours()]).toEqual([2027, 2, 20, 0]);
  });

  it("перехід на літній час не зсуває день (березень 2027)", () => {
    process.env.TZ = tz;
    const result = nextAfterLater(new Date(2027, 2, 20, 18));
    expect([result.getMonth(), result.getDate(), result.getHours()]).toEqual([3, 3, 0]);
  });
});

describe("зберігання розкладу (`lf.support`)", () => {
  beforeEach(() => window.localStorage.clear());

  it("порожньо або зіпсовано → null", () => {
    expect(readNextSupportAt()).toBeNull();
    for (const raw of ["not json", "null", "42", '"text"', "{}", '{"nextShowAt":5}', '{"nextShowAt":"garbage"}', '{"nextShowAt":null}']) {
      window.localStorage.setItem(SUPPORT_STORAGE_KEY, raw);
      expect(readNextSupportAt(), raw).toBeNull();
    }
  });

  it("deferSupportUntil записує ISO і повертає його; читання дає те саме", () => {
    const date = new Date("2027-01-03T00:00:00.000Z");
    expect(deferSupportUntil(date)).toBe(date.toISOString());
    expect(JSON.parse(window.localStorage.getItem(SUPPORT_STORAGE_KEY) ?? "")).toEqual({ nextShowAt: date.toISOString() });
    expect(readNextSupportAt()).toBe(date.toISOString());
  });

  it("повідомляє підписаних; після відписки — ні", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeSupport(listener);
    deferSupportUntil(new Date("2027-01-03T00:00:00.000Z"));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    deferSupportUntil(new Date("2027-01-04T00:00:00.000Z"));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("реагує на зміну в іншій вкладці (подія `storage`)", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeSupport(listener);
    window.dispatchEvent(new StorageEvent("storage", { key: SUPPORT_STORAGE_KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("сховище недоступне: не кидає, підписані все одно сповіщаються", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    const listener = vi.fn();
    const unsubscribe = subscribeSupport(listener);
    expect(() => deferSupportUntil(new Date("2027-01-03T00:00:00.000Z"))).not.toThrow();
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setItem.mockRestore();
  });

  it("серверний знімок — null (на сервері розкладу немає)", () => {
    expect(getServerNextSupportAt()).toBeNull();
  });
});