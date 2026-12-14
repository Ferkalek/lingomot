import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Card, Progress } from "@/lib/domain/types";
import { t } from "@/lib/i18n";
import { StudySession } from "./StudySession";
import { emptyFsrsProgress, fromLegacyLevel } from "@/lib/domain/fsrs";

const iso = "2026-12-05T10:00:00.000Z";
const fresh: Progress = emptyFsrsProgress();

function word(id: string, term: string, translation: string, forward: Progress = fresh): Card {
  return { id, deckId: "d", term, translation, progress: { forward, reverse: fresh }, createdAt: iso, updatedAt: iso };
}
const cards = [word("a", "to run", "бігти"), word("b", "to read", "читати")];

function setup(props: Partial<React.ComponentProps<typeof StudySession>> = {}) {
  const onRate = vi.fn(async () => undefined);
  const onExit = vi.fn();
  render(<StudySession title="IT" cards={cards} direction="forward" onRate={onRate} onExit={onExit} {...props} />);
  return { onRate, onExit };
}

const check = () => fireEvent.click(screen.getByRole("button", { name: t.study.check }));
const rate = async (grade: 1 | 2 | 3 | 4) => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${t.grades[grade]}`) }));
  });
};
const counter = (text: string) => expect(screen.getByText(text)).toBeTruthy();

describe("StudySession", () => {
  it("початок: назва, напрямок, лічильник 0 / N, перша картка; оцінка неактивна до перевірки", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1, name: "IT" })).toBeTruthy();
    expect(screen.getByText(t.directions.forward)).toBeTruthy();
    counter("0 / 2");
    expect(screen.getByRole("progressbar", { name: t.study.progressLabel }).getAttribute("aria-valuemax")).toBe("2");
    expect(screen.getByText("to run")).toBeTruthy();
    expect(screen.getByRole("button", { name: new RegExp(t.grades[3]) }).getAttribute("aria-disabled")).toBe("true");
  });

  it("підписи кнопок — прогноз планувальника для поточної картки (нове слово: одразу / 1 день / 2 дні / 8 днів)", () => {
    setup();
    check();
    expect(screen.getByRole("button", { name: new RegExp(`^${t.grades[1]}`) }).textContent).toContain("одразу");
    expect(screen.getByRole("button", { name: new RegExp(`^${t.grades[2]}`) }).textContent).toContain("1 день");
    expect(screen.getByRole("button", { name: new RegExp(`^${t.grades[3]}`) }).textContent).toContain("2 дні");
    expect(screen.getByRole("button", { name: new RegExp(`^${t.grades[4]}`) }).textContent).toContain("8 днів");
  });

  it("клік по «Легко» зберігає оцінку 4 і завершує картку", async () => {
    const { onRate } = setup();
    check();
    await rate(4);
    expect(onRate).toHaveBeenCalledWith("a", 4, expect.any(Date));
    counter("1 / 2");
  });

  it("клік по оцінці до перевірки нічого не зберігає", async () => {
    const { onRate } = setup();
    await rate(3);
    expect(onRate).not.toHaveBeenCalled();
  });

  it("перевірка → оцінка 3: зберігає, лічильник 1 / 2, наступна картка зі скинутим станом", async () => {
    const { onRate } = setup();
    fireEvent.change(screen.getByLabelText(t.study.inputLabel), { target: { value: "бігти" } });
    check();
    expect(screen.getByRole("status").textContent).toContain(t.study.result.match);
    await rate(3);
    expect(onRate).toHaveBeenCalledTimes(1);
    const [id, level, now] = onRate.mock.calls[0] as unknown as [string, number, Date];
    expect([id, level]).toEqual(["a", 3]);
    expect(now).toBeInstanceOf(Date);
    counter("1 / 2");
    expect(screen.getByText("to read")).toBeTruthy();
    expect((screen.getByLabelText(t.study.inputLabel) as HTMLInputElement).value).toBe("");
  });

  it("оцінка 1 повертає картку в кінець черги й не змінює лічильник", async () => {
    const { onRate } = setup();
    check();
    await rate(1);
    counter("0 / 2");
    expect(screen.getByText("to read")).toBeTruthy();
    check();
    await rate(3);
    counter("1 / 2");
    expect(screen.getByText("to run")).toBeTruthy();
    expect(onRate.mock.calls.map((call) => (call as unknown as [string, number])[0])).toEqual(["a", "b"]);
  });

  it("усі оцінено → підсумок: 2 / 2, пройдено, останні оцінки, «Змінити напрямок»", async () => {
    const { onExit } = setup();
    check();
    await rate(2);
    check();
    await rate(3);
    expect(screen.getByRole("status").textContent).toContain(t.study.sessionDone);
    counter("2 / 2");
    expect(screen.getByText("Пройдено: 2 слова")).toBeTruthy();
    expect(screen.getByText(`${t.grades[2]} 1`)).toBeTruthy();
    expect(screen.getByText(`${t.grades[3]} 1`)).toBeTruthy();
    expect(screen.queryByText(new RegExp(`^${t.grades[4]} `))).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: t.study.summary.changeDirection }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("підсумок бере останню оцінку слова: «Не знаю», потім «Добре» → одне слово на «Добре»", async () => {
    setup({ cards: [word("a", "to run", "бігти")] });
    check();
    await rate(1);
    check();
    await rate(3);
    expect(screen.getByText("Пройдено: 1 слово")).toBeTruthy();
    expect(screen.getByText(`${t.grades[3]} 1`)).toBeTruthy();
    expect(screen.queryByText(new RegExp(`^${t.grades[1]} `))).toBeNull();
  });

  it("помилка збереження: сповіщення, картка й лічильник на місці, повтор працює", async () => {
    const onRate = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValue(undefined);
    setup({ onRate });
    check();
    await rate(3);
    expect(screen.getByRole("alert").textContent).toContain(t.errors.generic);
    counter("0 / 2");
    expect(screen.getByText("to run")).toBeTruthy();
    await rate(3);
    expect(screen.queryByRole("alert")).toBeNull();
    counter("1 / 2");
  });

  it("подвійний клік під час збереження зберігає один раз", async () => {
    let finish: () => void = () => undefined;
    const onRate = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    setup({ onRate });
    check();
    const button = screen.getByRole("button", { name: new RegExp(t.grades[3]) });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(onRate).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    await waitFor(() => counter("1 / 2"));
  });

  it("після «Перевірити» фокус переходить на кнопки оцінки", () => {
    setup();
    check();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: new RegExp(t.grades[1]) }));
  });

  it("«Вийти» посеред сесії викликає onExit", () => {
    const { onExit } = setup();
    fireEvent.click(screen.getByRole("button", { name: t.study.exit }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("порожня черга (нічого повторювати) одразу показує завершення", () => {
    setup({ cards: [word("z", "x", "y", fromLegacyLevel(3, new Date().toISOString(), new Date()))] });
    expect(screen.getByRole("status").textContent).toContain(t.study.sessionDone);
    counter("0 / 0");
  });

  it("reverse показує переклад і порівнює зі словом", async () => {
    setup({ direction: "reverse" });
    expect(screen.getByText("бігти")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(t.study.inputLabel), { target: { value: "To Run" } });
    check();
    expect(screen.getByRole("status").textContent).toContain(t.study.result.match);
  });
});