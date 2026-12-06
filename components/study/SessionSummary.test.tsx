import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { SessionSummary } from "./SessionSummary";

describe("SessionSummary", () => {
  it("кількість пройдених (з множиною) і чіпи лише для рівнів зі словами", () => {
    render(<SessionSummary total={5} counts={{ 1: 0, 2: 2, 3: 3 }} onChangeDirection={() => undefined} />);
    expect(screen.getByRole("status").textContent).toContain(t.study.sessionDone);
    expect(screen.getByText("Пройдено: 5 слів")).toBeTruthy();
    expect(screen.getByText(`${t.levels[2]} 2`)).toBeTruthy();
    expect(screen.getByText(`${t.levels[3]} 3`)).toBeTruthy();
    expect(screen.queryByText(new RegExp(`^${t.levels[1]} `))).toBeNull();
  });

  it("«До колод» — посилання на головну, «Змінити напрямок» викликає обробник", () => {
    const onChangeDirection = vi.fn();
    render(<SessionSummary total={1} counts={{ 1: 0, 2: 0, 3: 1 }} onChangeDirection={onChangeDirection} />);
    expect(screen.getByRole("link", { name: t.study.summary.toDecks }).getAttribute("href")).toBe("/");
    fireEvent.click(screen.getByRole("button", { name: t.study.summary.changeDirection }));
    expect(onChangeDirection).toHaveBeenCalledTimes(1);
  });

  it("порожній підсумок (0 слів) не показує чіпів", () => {
    render(<SessionSummary total={0} counts={{ 1: 0, 2: 0, 3: 0 }} onChangeDirection={() => undefined} />);
    expect(screen.getByText("Пройдено: 0 слів")).toBeTruthy();
    expect(screen.queryByText(new RegExp(`^(${t.levels[1]}|${t.levels[2]}|${t.levels[3]}) `))).toBeNull();
  });
});