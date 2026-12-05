import "fake-indexeddb/auto";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import SettingsPage from "./page";

describe("/settings", () => {
  it("заголовок і обидві секції; одна primary-кнопка", () => {
    render(<SettingsPage />);
    expect(screen.getByRole("heading", { level: 1, name: t.settings.title })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: t.settings.language.title })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: t.settings.backup.title })).toBeTruthy();
    const primary = screen.getAllByRole("button").filter((b) => b.className.includes("bg-primary"));
    expect(primary).toHaveLength(1);
    expect(primary[0]?.textContent).toBe(t.settings.backup.export);
  });
});