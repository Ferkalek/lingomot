import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { uk } from "@/lib/i18n/uk";
import { BackupError } from "@/lib/storage/backup";
import { RepositoryError } from "@/lib/storage/repository";
import { ErrorFallback } from "./ErrorFallback";

describe("ErrorFallback", () => {
  it("показує текст помилки репозиторію з role=alert", () => {
    render(<ErrorFallback error={new RepositoryError("duplicate_title")} onRetry={() => {}} />);
    expect(screen.getByRole("alert").textContent).toContain(uk.errors.repository.duplicate_title);
  });

  it("помилка копії й невідома помилка", () => {
    const { rerender } = render(<ErrorFallback error={new BackupError("invalid_json", "x")} onRetry={() => {}} />);
    expect(screen.getByRole("alert").textContent).toContain(uk.errors.backup.invalid_json);
    rerender(<ErrorFallback error={new Error("boom")} onRetry={() => {}} />);
    expect(screen.getByRole("alert").textContent).toContain(uk.errors.generic);
    expect(screen.queryByText("boom")).toBeNull();
  });

  it("кнопка «Спробувати ще раз» викликає onRetry", () => {
    const onRetry = vi.fn();
    render(<ErrorFallback error={new Error("x")} onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: uk.errors.retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
