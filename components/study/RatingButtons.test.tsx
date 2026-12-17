import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { formatInterval } from "@/lib/i18n/interval";
import { RatingButtons } from "./RatingButtons";

const intervals = { 1: 0, 2: 1, 3: 6, 4: 20 };
const grades = [1, 2, 3, 4] as const;
const button = (grade: (typeof grades)[number]) => screen.getByRole("button", { name: new RegExp(`^${t.grades[grade]}`) });

describe("RatingButtons", () => {
  it("чотири кнопки з підписами оцінок і прогнозованими інтервалами", () => {
    render(<RatingButtons intervals={intervals} onRate={() => undefined} />);
    expect(screen.getAllByRole("button")).toHaveLength(4);
    for (const grade of grades) {
      expect(button(grade).textContent).toBe(`${t.grades[grade]}${formatInterval(intervals[grade], "uk", t)}`);
    }
    expect(button(1).textContent).toContain("одразу");
    expect(button(2).textContent).toContain("1 день");
    expect(button(3).textContent).toContain("6 днів");
    expect(button(4).textContent).toContain("3 тижні");
    expect(screen.getByRole("group", { name: t.study.rateGroup })).toBeTruthy();
  });

  it("підписи беруться з пропсу: інша картка — інші інтервали", () => {
    const { rerender } = render(<RatingButtons intervals={intervals} onRate={() => undefined} />);
    rerender(<RatingButtons intervals={{ 1: 0, 2: 3, 3: 30, 4: 400 }} onRate={() => undefined} />);
    expect(button(2).textContent).toContain("3 дні");
    expect(button(3).textContent).toContain("4 тижні");
    expect(button(4).textContent).toContain("1 рік");
  });

  it("клік викликає onRate з оцінкою 1–4", () => {
    const onRate = vi.fn();
    render(<RatingButtons intervals={intervals} onRate={onRate} />);
    for (const grade of grades) fireEvent.click(button(grade));
    expect(onRate.mock.calls).toEqual([[1], [2], [3], [4]]);
  });

  it("disabled: aria-disabled, клік ігнорується, кнопки лишаються фокусованими", () => {
    const onRate = vi.fn();
    render(<RatingButtons intervals={intervals} disabled onRate={onRate} />);
    for (const element of screen.getAllByRole("button")) {
      expect(element.getAttribute("aria-disabled")).toBe("true");
      expect((element as HTMLButtonElement).disabled).toBe(false);
      fireEvent.click(element);
    }
    expect(onRate).not.toHaveBeenCalled();
  });
});
