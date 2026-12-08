import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Level } from "@/lib/domain/types";
import { t } from "@/lib/i18n";
import { LevelChip } from "./LevelChip";

const tone: Record<Level, string> = { 1: "bg-mint", 2: "bg-warn-surface", 3: "bg-primary-tint" };

describe("LevelChip", () => {
  it.each([1, 2, 3] as const)("рівень %s: підпис, іконка й колір одночасно", (level) => {
    const { container } = render(<LevelChip level={level} />);
    const chip = container.firstElementChild as HTMLElement;
    expect(chip.textContent).toBe(t.levels[level]);
    expect(chip.querySelector("svg")).not.toBeNull();
    expect(chip.className).toContain(tone[level]);
  });

  it("іконки різних рівнів різні (форма, а не лише колір)", () => {
    const shapes = ([1, 2, 3] as const).map((level) => {
      const { container } = render(<LevelChip level={level} />);
      return container.querySelector("svg")?.innerHTML;
    });
    expect(new Set(shapes).size).toBe(3);
  });

  it("count додає кількість після підпису", () => {
    const { container } = render(<LevelChip level={2} count={5} />);
    expect((container.firstElementChild as HTMLElement).textContent).toBe(`${t.levels[2]} 5`);
  });

  it("size=sm: compact-чіп з меншою іконкою", () => {
    render(<LevelChip level={2} count={3} size="sm" />);
    const chip = screen.getByText(`${t.levels[2]} 3`).closest("span") as HTMLElement;
    expect(chip.className).toContain("py-0");
    expect(chip.querySelector("svg")?.getAttribute("class")).toContain("size-3");
  });
});