import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "./ProgressBar";

describe("ProgressBar", () => {
  it("має aria-атрибути й ширину заливки у відсотках", () => {
    render(<ProgressBar value={3} max={12} label="Прогрес" />);
    const bar = screen.getByRole("progressbar", { name: "Прогрес" });
    expect(bar.getAttribute("aria-valuenow")).toBe("3");
    expect(bar.getAttribute("aria-valuemax")).toBe("12");
    expect((bar.firstElementChild as HTMLElement).style.width).toBe("25%");
  });

  it("обмежує значення діапазоном 0…max і не ділить на нуль", () => {
    const { rerender } = render(<ProgressBar value={99} max={10} label="p" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("10");
    rerender(<ProgressBar value={-5} max={10} label="p" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0");
    rerender(<ProgressBar value={0} max={0} label="p" />);
    expect((screen.getByRole("progressbar").firstElementChild as HTMLElement).style.width).toBe("0%");
  });
});
