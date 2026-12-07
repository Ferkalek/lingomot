import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { toEditableRows, type EditableRow } from "@/lib/import/rows";
import type { ParsedRow } from "@/lib/storage/repository";
import { EditableRows } from "./EditableRows";

function setup(initial: ParsedRow[], spy?: (rows: EditableRow[]) => void) {
  function Harness() {
    const [rows, setRows] = useState(() => toEditableRows(initial));
    return (
      <EditableRows
        rows={rows}
        onChange={(next) => {
          spy?.(next);
          setRows(next);
        }}
      />
    );
  }
  render(<Harness />);
}

const ok: ParsedRow[] = [
  { term: "run", translation: "бігти", level: 2 },
  { term: "cat", translation: "кіт" },
  { term: "dog", translation: "пес" },
];

describe("EditableRows", () => {
  it("заголовок і лічильник «Розпізнано: N»; кожен рядок має два поля й кнопку видалення", () => {
    setup(ok);
    expect(screen.getByRole("heading", { name: "Попередній перегляд" })).toBeTruthy();
    expect(screen.getByText("Розпізнано: 3")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect((screen.getByLabelText("Слово/фраза, 2") as HTMLInputElement).value).toBe("cat");
    expect((screen.getByLabelText("Переклад, 2") as HTMLInputElement).value).toBe("кіт");
    expect(screen.getByRole("button", { name: "Видалити рядок 3" })).toBeTruthy();
  });

  it("без порожніх полів немає ні помилок, ні сповіщення", () => {
    setup(ok);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText("Заповніть поле або видаліть рядок.")).toBeNull();
  });

  it("редагування поля повертає оновлені рядки, решта полів (level) збережена", () => {
    const spy = vi.fn();
    setup(ok, spy);
    fireEvent.change(screen.getByLabelText("Слово/фраза, 1"), { target: { value: "walk" } });
    const rows = spy.mock.calls[0]![0] as EditableRow[];
    expect(rows[0]).toMatchObject({ term: "walk", translation: "бігти", level: 2 });
    expect(rows).toHaveLength(3);
    expect((screen.getByLabelText("Слово/фраза, 1") as HTMLInputElement).value).toBe("walk");
  });

  it("порожнє поле: помилка під ним, aria-invalid, сповіщення з множиною", () => {
    setup([{ term: "a", translation: "" }, { term: "", translation: "" }, { term: "b", translation: "в" }]);
    const translation = screen.getByLabelText("Переклад, 1");
    expect(translation.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByLabelText("Слово/фраза, 1").getAttribute("aria-invalid")).toBeNull();
    expect(screen.getAllByText("Заповніть поле або видаліть рядок.")).toHaveLength(3);
    expect(screen.getByRole("status").textContent).toContain("2 рядки потребують виправлення");
  });

  it("сповіщення в однині й множині «багато»", () => {
    setup([{ term: "a", translation: "" }]);
    expect(screen.getByRole("status").textContent).toContain("1 рядок потребує виправлення");
  });

  it("виправлення поля прибирає помилку й сповіщення", () => {
    setup([{ term: "a", translation: "" }]);
    fireEvent.change(screen.getByLabelText("Переклад, 1"), { target: { value: "б" } });
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByLabelText("Переклад, 1").getAttribute("aria-invalid")).toBeNull();
  });

  it("поле з самими пробілами вважається порожнім", () => {
    setup([{ term: "a", translation: "   " }]);
    expect(screen.getByLabelText("Переклад, 1").getAttribute("aria-invalid")).toBe("true");
  });

  it("видалення рядка: без підтвердження, лічильник і нумерація оновлюються", () => {
    const spy = vi.fn();
    setup(ok, spy);
    fireEvent.click(screen.getByRole("button", { name: "Видалити рядок 2" }));
    expect((spy.mock.calls[0]![0] as EditableRow[]).map((r) => r.term)).toEqual(["run", "dog"]);
    expect(screen.getByText("Розпізнано: 2")).toBeTruthy();
    expect((screen.getByLabelText("Слово/фраза, 2") as HTMLInputElement).value).toBe("dog");
  });

  it("після видалення фокус переходить на кнопку наступного рядка", () => {
    setup(ok);
    fireEvent.click(screen.getByRole("button", { name: "Видалити рядок 2" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Видалити рядок 2" }));
  });

  it("після видалення останнього рядка фокус — на попередньому; після видалення єдиного — на заголовку", () => {
    setup([{ term: "a", translation: "б" }, { term: "c", translation: "д" }]);
    fireEvent.click(screen.getByRole("button", { name: "Видалити рядок 2" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Видалити рядок 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Видалити рядок 1" }));
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Попередній перегляд" }));
    expect(screen.getByText("Усі рядки видалено.")).toBeTruthy();
    expect(screen.getByText("Розпізнано: 0")).toBeTruthy();
  });

  it("видалення рядка з помилкою прибирає сповіщення", () => {
    setup([{ term: "a", translation: "" }, { term: "b", translation: "в" }]);
    fireEvent.click(screen.getByRole("button", { name: "Видалити рядок 1" }));
    expect(screen.queryByRole("status")).toBeNull();
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(1);
  });
});