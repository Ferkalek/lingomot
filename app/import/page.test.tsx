import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import ImportPage from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("/import (M2)", () => {
  it("заголовок і форма з однією primary-кнопкою", () => {
    render(<ImportPage />);
    expect(screen.getByRole("heading", { level: 1, name: t.importPage.title })).toBeTruthy();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button", { name: t.importPage.submit }).className).toContain("bg-primary");
  });
});