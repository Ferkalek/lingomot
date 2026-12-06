import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { RatingButtons } from "./RatingButtons";

describe("RatingButtons", () => {
  it("три кнопки з підписами рівнів і інтервалів", () => {
    render(<RatingButtons onRate={() => undefined} />);
    expect(screen.getAllByRole("button")).toHaveLength(3);
    for (const level of [1, 2, 3] as const) {
      expect(screen.getByRole("button", { name: new RegExp(t.levels[level]) }).textContent).toContain(t.intervals[level]);
    }
    expect(screen.getByRole("group", { name: t.study.rateGroup })).toBeTruthy();
  });

  it("клік викликає onRate з рівнем", () => {
    const onRate = vi.fn();
    render(<RatingButtons onRate={onRate} />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(t.levels[1]) }));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(t.levels[2]) }));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(t.levels[3]) }));
    expect(onRate.mock.calls).toEqual([[1], [2], [3]]);
  });

  it("disabled: aria-disabled, клік ігнорується, кнопки лишаються фокусованими", () => {
    const onRate = vi.fn();
    render(<RatingButtons disabled onRate={onRate} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button.getAttribute("aria-disabled")).toBe("true");
      expect((button as HTMLButtonElement).disabled).toBe(false);
      fireEvent.click(button);
    }
    expect(onRate).not.toHaveBeenCalled();
  });
});