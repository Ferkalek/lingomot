import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import ImportPage from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("/import (M4)", () => {
  it("заголовок, перемикач джерел і одна primary-кнопка", () => {
    render(<ImportPage />);
    expect(screen.getByRole("heading", { level: 1, name: t.importPage.title })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    const primaries = screen.getAllByRole("button").filter((b) => b.className.includes("bg-primary"));
    expect(primaries).toHaveLength(1);
    expect(primaries[0]!.textContent).toBe(t.importPage.sheet.load);
  });
});