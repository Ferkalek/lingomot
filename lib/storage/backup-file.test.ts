import { describe, expect, it } from "vitest";
import { emptyFsrsProgress } from "../domain/fsrs";
import { parseBackup, type BackupV2 } from "./backup";
import { backupFileName, serializeBackup } from "./backup-file";

describe("backupFileName", () => {
  it("локальна дата з нулями: lingomot-backup-YYYY-MM-DD.json", () => {
    expect(backupFileName(new Date(2026, 0, 5, 23, 59))).toBe("lingomot-backup-2026-01-05.json");
    expect(backupFileName(new Date(2026, 11, 14, 0, 1))).toBe("lingomot-backup-2026-12-14.json");
  });
});

describe("serializeBackup", () => {
  it("дає JSON, який приймає parseBackup, і читабельний (з відступами)", () => {
    const progress = emptyFsrsProgress();
    const backup: BackupV2 = {
      version: 2,
      exportedAt: "2026-12-04T10:00:00.000Z",
      decks: [{ id: "d1", title: "Англійська", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }],
      cards: [{ id: "c1", deckId: "d1", term: "run", translation: "бігти", progress: { forward: progress, reverse: progress }, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }],
      reviews: [],
    };
    const text = serializeBackup(backup);
    expect(text).toContain("\n  ");
    expect(parseBackup(text)).toEqual(backup);
  });
});