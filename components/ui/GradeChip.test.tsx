import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { GradeChip } from "./GradeChip";

describe("GradeChip", () => {
  it("підпис оцінки текстом, з кількістю — «Важко 2»", () => {
    const { container, rerender } = render(<GradeChip grade={3} />);
    expect(container.textContent).toBe(t.grades[3]);
    rerender(<GradeChip grade={2} count={2} />);
    expect(screen.getByText(`${t.grades[2]} 2`)).toBeTruthy();
  });

  it("тони: «Не знаю» нейтральний, «Важко» — warn, «Добре» і «Легко» — primary", () => {
    const tone = (grade: 1 | 2 | 3 | 4) => {
      const { container, unmount } = render(<GradeChip grade={grade} />);
      const classes = (container.firstElementChild as HTMLElement).className;
      unmount();
      return classes;
    };
    expect(tone(1)).toContain("bg-mint");
    expect(tone(2)).toContain("bg-warn-surface");
    expect(tone(3)).toContain("bg-primary-tint");
    expect(tone(4)).toContain("bg-primary-tint");
  });
});
