import { describe, expect, it } from "vitest";
import { MIN_REVIEW_DAYS, SNOOZE_DAYS, SUPPORTED_DAYS, SUPPORT_URLS, supportMethods } from "./config";

describe("supportMethods", () => {
  it("українською — Ko-fi і Monobank (ADR-045)", () => {
    expect(supportMethods("uk")).toEqual(["koFi", "monobank"]);
  });

  it("англійською та польською — лише Ko-fi", () => {
    expect(supportMethods("en")).toEqual(["koFi"]);
    expect(supportMethods("pl")).toEqual(["koFi"]);
  });

  it("невідома мова — як не українська", () => {
    expect(supportMethods("de")).toEqual(["koFi"]);
  });
});

describe("налаштування підтримки", () => {
  it("посилання — https і непорожні (інакше спосіб мовчки зникає)", () => {
    for (const url of Object.values(SUPPORT_URLS)) expect(url).toMatch(/^https:\/\/\S+$/);
  });

  it("розклад: 7 днів до першого показу, 14 — «Не зараз», 90 — «Підтримати» (ADR-042)", () => {
    expect([MIN_REVIEW_DAYS, SNOOZE_DAYS, SUPPORTED_DAYS]).toEqual([7, 14, 90]);
  });
});