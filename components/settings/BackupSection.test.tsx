import "fake-indexeddb/auto";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import { parseBackup } from "@/lib/storage/backup";
import { serializeBackup } from "@/lib/storage/backup-file";
import { BackupSection } from "./BackupSection";

const download = vi.hoisted(() => vi.fn());
vi.mock("@/lib/download", () => ({ downloadTextFile: download }));

const repo = getRepository();
const empty = { version: 2 as const, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] };

beforeEach(async () => {
  download.mockClear();
  await repo.importAll(empty);
});

const fileInput = () => screen.getByTestId("backup-file") as HTMLInputElement;
const pick = (text: string) => fireEvent.change(fileInput(), { target: { files: [new File([text], "backup.json", { type: "application/json" })] } });

async function backupText() {
  const source = await repo.createDeck({ title: "Файл" });
  await repo.addCard({ deckId: source.id, term: "a", translation: "б" });
  await repo.addCard({ deckId: source.id, term: "c", translation: "д" });
  const text = serializeBackup(await repo.exportAll());
  await repo.importAll(empty);
  return text;
}

describe("BackupSection — експорт", () => {
  it("віддає файл lingomot-backup-….json із усіма даними й показує повідомлення", async () => {
    const deck = await repo.createDeck({ title: "Англійська", language: "англійська" });
    await repo.addCard({ deckId: deck.id, term: "run", translation: "бігти" });
    render(<BackupSection />);
    fireEvent.click(screen.getByRole("button", { name: t.settings.backup.export }));
    await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
    const [name, text] = download.mock.calls[0] as [string, string];
    expect(name).toMatch(/^lingomot-backup-\d{4}-\d{2}-\d{2}\.json$/);
    const backup = parseBackup(text);
    expect(backup.decks.map((d) => d.title)).toEqual(["Англійська"]);
    expect(backup.cards.map((c) => c.term)).toEqual(["run"]);
    expect(screen.getByRole("status").textContent).toContain(name);
  });

  it("порожні дані теж експортуються", async () => {
    render(<BackupSection />);
    fireEvent.click(screen.getByRole("button", { name: t.settings.backup.export }));
    await waitFor(() => expect(download).toHaveBeenCalled());
    expect(parseBackup((download.mock.calls[0] as [string, string])[1]).decks).toEqual([]);
  });
});

describe("BackupSection — відновлення", () => {
  it("валідний файл → діалог із кількістю колод і слів; підтвердження повністю замінює дані", async () => {
    const text = await backupText();
    await repo.createDeck({ title: "Поточна" }); // буде замінена
    render(<BackupSection />);
    pick(text);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: t.settings.backup.confirmTitle })).toBeTruthy();
    expect(dialog.textContent).toContain("1 колода");
    expect(dialog.textContent).toContain("2 слова");
    fireEvent.click(within(dialog).getByRole("button", { name: t.settings.backup.confirmAction }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain(t.settings.backup.restored));
    expect((await repo.listDecks()).map((d) => d.title)).toEqual(["Файл"]);
    expect(await repo.listCards((await repo.listDecks())[0]!.id)).toHaveLength(2);
  });

  it("скасування в діалозі нічого не змінює", async () => {
    const text = await backupText();
    await repo.createDeck({ title: "Поточна" });
    render(<BackupSection />);
    pick(text);
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: t.common.cancel }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect((await repo.listDecks()).map((d) => d.title)).toEqual(["Поточна"]);
  });

  it("не JSON → помилка, діалогу немає, дані на місці", async () => {
    await repo.createDeck({ title: "Поточна" });
    render(<BackupSection />);
    pick("це не json");
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.backup.invalid_json));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(await repo.listDecks()).toHaveLength(1);
  });

  it("невідома версія й пошкоджена структура → свої тексти помилок", async () => {
    render(<BackupSection />);
    pick(JSON.stringify({ version: 3, exportedAt: "2026-01-01T00:00:00.000Z", decks: [], cards: [], reviews: [] }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.backup.unsupported_version));
    pick(JSON.stringify({ version: 1, exportedAt: "2026-01-01T00:00:00.000Z", decks: "x", cards: [] }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.backup.invalid_data));
  });

  it("після вибору файлу поле скидається, тож той самий файл можна обрати знову", async () => {
    render(<BackupSection />);
    pick("не json");
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(fileInput().value).toBe("");
  });

  it("нове повідомлення замінює попереднє", async () => {
    render(<BackupSection />);
    pick("не json");
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: t.settings.backup.export }));
    await waitFor(() => expect(screen.getByRole("status")).toBeTruthy());
    expect(screen.queryByRole("alert")).toBeNull();
  });
});